import "server-only";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ProjectError } from "./validation";

function localHost(host: string | null) {
  return !!host && /^(localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/i.test(host);
}

function enabled(host: string | null) {
  return process.env.NODE_ENV === "development" &&
    process.env.ENABLE_LOCAL_PROJECT_ADMIN === "true" && localHost(host);
}

export async function requireAdminPage() {
  const requestHeaders = await headers();
  if (!enabled(requestHeaders.get("host"))) notFound();
}

export function requireAdminRequest(request: Request, mutation = false) {
  const host = request.headers.get("host");
  if (!enabled(host)) throw new ProjectError(403, "Local project management is disabled.");
  if (mutation) {
    const origin = request.headers.get("origin");
    let sameOrigin = false;
    try {
      const url = new URL(origin || "");
      sameOrigin = (url.protocol === "http:" || url.protocol === "https:") &&
        url.host.toLowerCase() === host?.toLowerCase() && url.origin === origin;
    } catch { /* Missing and invalid origins are rejected. */ }
    const site = request.headers.get("sec-fetch-site");
    if (!sameOrigin || (site && site !== "same-origin")) throw new ProjectError(403, "Request origin is not allowed.");
  }
}

