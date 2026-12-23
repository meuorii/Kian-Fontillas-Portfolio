import { requireAdminRequest } from "@/lib/projects/admin-access";
import { cleanupOrphans } from "@/lib/projects/assets";
import { errorResponse } from "@/lib/projects/http";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    requireAdminRequest(request, true);
    return Response.json(await cleanupOrphans());
  } catch (error) { return errorResponse(error); }
}

