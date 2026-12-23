import { requireAdminRequest } from "@/lib/projects/admin-access";
import { errorResponse, readJson } from "@/lib/projects/http";
import { getAdminProjects, saveProject } from "@/lib/projects/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    requireAdminRequest(request);
    return Response.json({ projects: await getAdminProjects() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return errorResponse(error); }
}

export async function POST(request: Request) {
  try {
    requireAdminRequest(request, true);
    return Response.json(await saveProject(await readJson(request), undefined, undefined, request.headers.get("idempotency-key") || undefined), { status: 201 });
  } catch (error) { return errorResponse(error); }
}

