import "server-only";
import { ProjectError } from "./validation";
import { ConfigurationError } from "@/lib/configuration-error";

export function errorResponse(error: unknown) {
  if (error instanceof ConfigurationError && process.env.NODE_ENV === "development") {
    return Response.json({ error: error.message }, { status: 503 });
  }
  if (error instanceof ProjectError) {
    return Response.json({ error: error.message, ...(error.fields ? { fields: error.fields } : {}) }, { status: error.status });
  }
  // Do not log SDK errors, which can contain connection strings or credentials.
  console.error("Project management request failed.");
  return Response.json({ error: "The request could not be completed. Please try again." }, { status: 503 });
}

export async function readLimitedBody(request: Request, limit: number) {
  if (Number(request.headers.get("content-length") || 0) > limit) throw new ProjectError(413, "Request is too large.");
  const reader = request.body?.getReader();
  if (!reader) throw new ProjectError(400, "Request body is required.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw new ProjectError(413, "Request is too large.");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return bytes;
}

export async function readJson(request: Request): Promise<unknown> {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    throw new ProjectError(400, "Expected JSON.");
  }
  const body = new TextDecoder().decode(await readLimitedBody(request, 100000));
  try { return JSON.parse(body) as unknown; } catch { throw new ProjectError(400, "Invalid JSON."); }
}

