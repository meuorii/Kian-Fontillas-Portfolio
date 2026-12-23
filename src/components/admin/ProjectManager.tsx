"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { toProjectInput, type AdminProject, type ProjectStatus } from "@/types/project";
import ProjectForm from "./ProjectForm";
import ConfirmDialog from "./ConfirmDialog";
import { adminRequest, jsonRequest } from "./api";

type SaveResult = { project: AdminProject; cleanupPending: boolean };
const button = "motion-control inline-flex min-h-11 items-center justify-center rounded-md border border-border px-3 text-sm font-medium hover:bg-secondary disabled:opacity-50";

export default function ProjectManager({ initialProjects, initialError, initialNotice = "" }: { initialProjects: AdminProject[]; initialError: boolean; initialNotice?: string }) {
  const [projects, setProjects] = useState(initialProjects);
  const [loadError, setLoadError] = useState(initialError);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | ProjectStatus>("all");
  const [editing, setEditing] = useState<AdminProject | null>(null);
  const [deleting, setDeleting] = useState<AdminProject | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(initialNotice);
  const [error, setError] = useState("");

  async function reload() {
    setBusy(true); setError("");
    try {
      const result = await adminRequest<{ projects: AdminProject[] }>("/api/admin/projects");
      setProjects(result.projects); setLoadError(false);
    } catch { setLoadError(true); }
    finally { setBusy(false); }
  }
  function saved(result: SaveResult) {
    setProjects((previous) => previous.map((item) => item.id === result.project.id ? result.project : item));
    setEditing(null);
    setNotice(result.cleanupPending ? "Project saved. Some image cleanup is pending." : "Project saved.");
  }
  async function changeStatus(project: AdminProject, status: ProjectStatus) {
    if (busy) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const result = await adminRequest<SaveResult>("/api/admin/projects/" + project.id,
        jsonRequest("PATCH", { project: { ...toProjectInput(project), status }, revision: project.revision }));
      setProjects((previous) => previous.map((item) => item.id === project.id ? result.project : item));
      setNotice(status === "published" ? "Project published." : "Project moved to draft.");
    } catch (failure) {
      setError((failure instanceof Error ? failure.message : "Could not update the project.") + " Open Edit project to review its fields.");
    } finally { setBusy(false); }
  }
  async function deleteProject() {
    if (!deleting || busy) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const result = await adminRequest<{ cleanupPending: boolean }>("/api/admin/projects/" + deleting.id,
        jsonRequest("DELETE", { revision: deleting.revision }));
      setProjects((previous) => previous.filter((item) => item.id !== deleting.id));
      setDeleting(null);
      setNotice(result.cleanupPending ? "Project deleted. Some image cleanup is pending." : "Project deleted.");
    } catch (failure) {
      setDeleting(null);
      setError(failure instanceof Error ? failure.message : "Could not delete the project.");
    } finally { setBusy(false); }
  }
  async function cleanup() {
    if (busy) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const result = await adminRequest<{ pending: number }>("/api/admin/cleanup", { method: "POST" });
      setNotice(result.pending ? "Some images still need cleanup. Try again later." : "Unused image cleanup completed.");
    } catch { setError("Image cleanup could not be completed. Please try again."); }
    finally { setBusy(false); }
  }

  if (editing) return <ProjectForm key={editing.id} project={editing} onCancel={() => setEditing(null)} onSaved={saved} />;
  const visible = projects.filter((project) => project.title.toLowerCase().includes(search.trim().toLowerCase()) &&
    (filter === "all" || project.status === filter));
  return (
    <>
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted hover:text-foreground"><ArrowLeft size={16} aria-hidden="true" /> Back to portfolio</Link>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] font-semibold tracking-[-0.035em]">Project management</h1>
          <p className="mt-2 text-muted">Manage drafts and published projects.</p>
        </div>
        <Link href="/admin/projects/new" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-foreground px-5 text-sm font-semibold text-background"><Plus size={17} aria-hidden="true" /> New project</Link>
      </div>
      <div role="status" className="mt-4 text-sm text-muted">{notice}</div>
      {error && <div className="mt-4">
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p>
        <button type="button" onClick={() => void reload()} disabled={busy} className={button + " mt-2"}>Reload projects</button>
      </div>}
      {loadError ? <div role="alert" className="mt-8 rounded-lg border border-border p-5">
        <p>Projects could not be loaded.</p>
        <button type="button" onClick={() => void reload()} disabled={busy} className={button + " mt-3"}>{busy ? "Loading…" : "Try again"}</button>
      </div> : <>
        {projects.length > 0 && <div className="mt-9 flex flex-wrap items-end gap-4 border-b border-border pb-6">
          <label className="min-w-0 flex-1 text-sm font-medium">Search projects
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by title" className="mt-2 block w-full rounded-md border border-border bg-surface px-3 py-2.5 text-base" />
          </label>
          <label className="text-sm font-medium">Status
            <select value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)} className="mt-2 block min-h-11 rounded-md border border-border bg-surface px-3 text-base">
              <option value="all">All statuses</option><option value="draft">Draft</option><option value="published">Published</option>
            </select>
          </label>
        </div>}
        {!projects.length ? <div className="mt-10 border-y border-border py-8">
          <h2 className="text-2xl font-semibold">No projects yet</h2>
          <p className="mt-2 text-muted">Add your first project to start building your portfolio.</p>
          <Link href="/admin/projects/new" className={button + " mt-4"}>New project</Link>
        </div> : !visible.length ? <p className="py-8 text-muted">No projects match your search or filter.</p> :
          <ul className="divide-y divide-border">
            {visible.map((project) => <li key={project.id} className="flex flex-wrap items-center gap-4 py-5">
              <div className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-md border border-border bg-secondary sm:w-32">
                {project.coverPreview && <Image src={project.coverPreview.src} alt="" fill sizes="128px" className="object-contain" />}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="break-words text-lg font-semibold">{project.title}</h2>
                <p className="mt-1 text-sm text-muted">{project.category || "No category"} · {project.status === "draft" ? "Draft" : "Published"}</p>
                <p className="mt-1 text-xs text-muted">Updated {new Date(project.updatedAt).toLocaleDateString("en", { dateStyle: "medium", timeZone: "UTC" })}</p>
              </div>
              <div className="flex w-full flex-wrap gap-2 lg:w-auto">
                <button type="button" disabled={busy} onClick={() => { setNotice(""); setError(""); setEditing(project); }} className={button}>Edit project</button>
                <button type="button" disabled={busy} onClick={() => void changeStatus(project, project.status === "draft" ? "published" : "draft")} className={button}>{project.status === "draft" ? "Publish" : "Move to draft"}</button>
                <button type="button" disabled={busy} onClick={() => setDeleting(project)} className={button + " text-red-700 dark:text-red-400"}>Delete</button>
              </div>
            </li>)}
          </ul>}
      </>}
      <div className="mt-8 border-t border-border pt-5">
        <button type="button" disabled={busy} onClick={() => void cleanup()} className={button}>Cleanup unused images</button>
      </div>
      {deleting && <ConfirmDialog title="Delete project?" description={`This will permanently remove “${deleting.title}” and its associated images.`} confirmLabel="Delete project" destructive busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => void deleteProject()} />}
    </>
  );
}

