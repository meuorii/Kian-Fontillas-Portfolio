import type { FieldErrors } from "@/types/project";

export class ApiFailure extends Error {
  constructor(message: string, public fields: FieldErrors = {}) { super(message); }
}

export async function adminRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try { response = await fetch(url, { ...options, cache: "no-store" }); }
  catch { throw new ApiFailure("The request failed. Please try again."); }
  let body: unknown;
  try { body = await response.json(); }
  catch { throw new ApiFailure("The request failed. Please try again."); }
  if (!response.ok) {
    const error = body as { error?: string; fields?: FieldErrors };
    throw new ApiFailure(error.error || "The request failed.", error.fields || {});
  }
  return body as T;
}

export function jsonRequest(method: string, body: unknown): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

