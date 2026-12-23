import { requireAdminRequest } from "@/lib/projects/admin-access";
import { uploadProjectImage } from "@/lib/projects/assets";
import { errorResponse, readLimitedBody } from "@/lib/projects/http";
import { maxImageBytes } from "@/lib/cloudinary";
import { ProjectError } from "@/lib/projects/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    requireAdminRequest(request, true);
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().startsWith("multipart/form-data;")) throw new ProjectError(400, "Expected a file upload.");
    const bytes = await readLimitedBody(request, maxImageBytes + 65536);
    let form: FormData;
    try { form = await new Response(bytes, { headers: { "content-type": contentType } }).formData(); }
    catch { throw new ProjectError(400, "Invalid file upload."); }
    const file = form.get("image");
    if (!(file instanceof File)) throw new ProjectError(400, "Choose an image.");
    return Response.json(await uploadProjectImage(file), { status: 201 });
  } catch (error) { return errorResponse(error); }
}

