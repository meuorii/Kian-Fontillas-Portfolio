import { requireAdminPage } from "@/lib/projects/admin-access";
import { getAdminProjects } from "@/lib/projects/repository";
import ProjectManager from "@/components/admin/ProjectManager";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function AdminProjectsPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  await requireAdminPage();
  const { notice } = await searchParams;
  const initialNotice = notice === "published" ? "Project published." : notice === "draft" ? "Project saved as draft." : "";
  let projects;
  try { projects = await getAdminProjects(); }
  catch { return <div className="public-container py-14"><ProjectManager initialProjects={[]} initialError /></div>; }
  return <div className="public-container py-14"><ProjectManager initialProjects={projects} initialError={false} initialNotice={initialNotice} /></div>;
}

