import { requireAdminPage } from "@/lib/projects/admin-access";
import ProjectForm from "@/components/admin/ProjectForm";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function NewProjectPage() {
  await requireAdminPage();
  return <div className="public-container py-14"><ProjectForm /></div>;
}

