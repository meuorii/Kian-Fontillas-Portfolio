import { requireAdminRequest } from "@/lib/projects/admin-access";
import { errorResponse, readJson } from "@/lib/projects/http";
import { getAdminProjectById, removeProject, saveProject } from "@/lib/projects/repository";
import { ProjectError } from "@/lib/projects/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

function payload(value: unknown): { project: unknown; revision: number } {
  if (!value || typeof value !== "object" || !("revision" in value) ||
      typeof value.revision !== "number" || !("project" in value)) throw new ProjectError(400, "Invalid request.");
  return { project: value.project, revision: value.revision };
}

export async function GET(request: Request, context: Context) {
  try {
    requireAdminRequest(request);
    return Response.json({ project: await getAdminProjectById((await context.params).id) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return errorResponse(error); }
}

export async function PATCH(request: Request, context: Context) {
  try {
    requireAdminRequest(request, true);
    const body = payload(await readJson(request));
    return Response.json(await saveProject(body.project, (await context.params).id, body.revision));
  } catch (error) { return errorResponse(error); }
}

export async function DELETE(request: Request, context: Context) {
  try {
    requireAdminRequest(request, true);
    const body = await readJson(request);
    if (!body || typeof body !== "object" || !("revision" in body) || typeof body.revision !== "number") throw new ProjectError(400, "Invalid revision.");
    return Response.json(await removeProject((await context.params).id, body.revision));
  } catch (error) { return errorResponse(error); }
}

