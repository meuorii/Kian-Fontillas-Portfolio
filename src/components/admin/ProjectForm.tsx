"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, X } from "lucide-react";
import {
  emptyProject, projectCategories, slugify, toProjectInput,
  type AdminProject, type FieldErrors, type ProjectInput, type ProjectStatus, type ProjectImage,
} from "@/types/project";
import { adminRequest, ApiFailure, jsonRequest } from "./api";
import ImageFields from "./ImageFields";
import ConfirmDialog from "./ConfirmDialog";

type SaveResult = { project: AdminProject; cleanupPending: boolean };
const inputClass = "mt-2 w-full rounded-md border border-border bg-surface px-3.5 py-2.5 text-base text-foreground placeholder:text-muted";

function Field({ name, label, error, children, hint }: {
  name: string; label: string; error?: string; children: ReactNode; hint?: string;
}) {
  return <div>
    <label htmlFor={name} className="text-sm font-semibold">{label}</label>
    {children}
    {hint && <p id={name + "-hint"} className="mt-1 text-xs text-muted">{hint}</p>}
    {error && <p id={name + "-error"} role="alert" className="mt-1 text-sm text-red-700 dark:text-red-400">{error}</p>}
  </div>;
}

export default function ProjectForm({ project, onSaved, onCancel }: {
  project?: AdminProject; onSaved?: (result: SaveResult) => void; onCancel?: () => void;
}) {
  const router = useRouter();
  const [initial, setInitial] = useState<ProjectInput>(() => project ? toProjectInput(project) : emptyProject());
  const [form, setForm] = useState<ProjectInput>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [technology, setTechnology] = useState("");
  const [manualSlug, setManualSlug] = useState(!!project);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const saving = useRef(false);
  const creationKey = useRef<string | null>(null);
  const dirty = JSON.stringify(form) !== JSON.stringify(initial) || !!technology.trim();

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    const intercept = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      event.preventDefault();
      event.stopPropagation();
      setPendingHref(url.pathname + url.search + url.hash);
      setDiscard(true);
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", intercept, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", intercept, true);
    };
  }, [dirty]);

  useEffect(() => {
    const first = Object.keys(errors)[0];
    if (first) document.getElementById(first)?.focus();
  }, [errors]);

  function update<K extends keyof ProjectInput>(key: K, value: ProjectInput[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }
  function attributes(name: string) {
    return { id: name, "aria-invalid": !!errors[name], "aria-describedby": errors[name] ? name + "-error" : undefined };
  }
  function addTechnology() {
    const value = technology.trim().replace(/\s+/g, " ");
    if (!value) return;
    if (value.length > 60 || form.technologies.length >= 30) { setMessage("Use up to 30 technologies, with 60 characters each."); return; }
    if (form.technologies.some((item) => item.toLowerCase() === value.toLowerCase())) {
      setMessage("That technology is already listed."); return;
    }
    update("technologies", [...form.technologies, value]);
    setTechnology(""); setMessage("");
  }
  function leave() {
    if (onCancel) onCancel();
    else router.push("/admin/projects");
  }
  function cancel() {
    if (dirty) { setPendingHref(null); setDiscard(true); }
    else leave();
  }
  async function save(status: ProjectStatus) {
    if (saving.current || uploading) return;
    const pendingTechnology = technology.trim().replace(/\s+/g, " ");
    const technologies = [...form.technologies];
    if (pendingTechnology && !technologies.some((item) => item.toLowerCase() === pendingTechnology.toLowerCase())) {
      if (technologies.length >= 30) {
        setErrors({ technologies: "Use at most 30 technologies." });
        document.getElementById("technology")?.focus();
        return;
      }
      technologies.push(pendingTechnology);
    }
    saving.current = true; setBusy(true); setErrors({}); setMessage("");
    try {
      const payload = { ...form, technologies, status };
      const request = project ? jsonRequest("PATCH", { project: payload, revision: project.revision }) : jsonRequest("POST", payload);
      if (!project) {
        creationKey.current ??= window.crypto.randomUUID();
        request.headers = { "Content-Type": "application/json", "Idempotency-Key": creationKey.current };
      }
      const result = await adminRequest<SaveResult>(
        project ? "/api/admin/projects/" + project.id : "/api/admin/projects",
        request,
      );
      const saved = toProjectInput(result.project);
      setInitial(saved);
      setForm(saved); setTechnology("");
      if (onSaved) onSaved(result);
      else { router.push("/admin/projects?notice=" + (status === "published" ? "published" : "draft")); router.refresh(); }
    } catch (error) {
      setErrors(error instanceof ApiFailure ? error.fields : {});
      setMessage(error instanceof Error ? error.message : "Could not save the project.");
    } finally { saving.current = false; setBusy(false); }
  }

  const previews: Record<string, ProjectImage> = { ...project?.screenshotPreviews };
  if (project?.cover && project.coverPreview) previews[project.cover.assetId] = project.coverPreview;
  const imageProps = {
    value: { cover: form.cover, screenshots: form.screenshots }, previews,
    onChange: (images: Pick<ProjectInput, "cover" | "screenshots">) => setForm((previous) => ({ ...previous, ...images })),
    busy: uploading || busy, onBusy: setUploading, errors,
  };
  return (
    <div>
      <button type="button" onClick={cancel} disabled={busy || uploading} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted hover:text-foreground">
        <ArrowLeft size={16} aria-hidden="true" /> Back to projects
      </button>
      <h1 className="mt-5 text-[clamp(2.25rem,5vw,3.5rem)] font-semibold tracking-[-0.035em]">{project ? "Edit project" : "New project"}</h1>
      <p className="mt-2 text-muted">{project ? "Update project details and images." : "Add project details and upload screenshots."}</p>
      <form noValidate onSubmit={(event) => { event.preventDefault(); void save("published"); }} className="mt-9">
        <fieldset disabled={busy || uploading} className="min-w-0">
          <div className="grid items-start gap-9 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="space-y-8">
              <section className="space-y-4">
                <h2 className="text-xl font-semibold">Project details</h2>
                <Field name="title" label="Project title" error={errors.title}>
                  <input {...attributes("title")} value={form.title} maxLength={120} placeholder="Project name" onChange={(event) => {
                    const title = event.target.value;
                    setForm((previous) => ({ ...previous, title, ...(!manualSlug ? { slug: slugify(title) } : {}) }));
                  }} className={inputClass} />
                </Field>
                <Field name="slug" label="Slug" error={errors.slug} hint="Used in the project URL.">
                  <input {...attributes("slug")} aria-describedby={errors.slug ? "slug-error" : "slug-hint"} value={form.slug} maxLength={80} onChange={(event) => { setManualSlug(true); update("slug", event.target.value); }} className={inputClass} />
                </Field>
                {project?.status === "published" && form.slug !== project.slug && <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" checked={form.confirmSlugChange} onChange={(event) => update("confirmSlugChange", event.target.checked)} className="mt-1 accent-focus" />
                  I understand changing the published slug will break the old URL.
                </label>}
                <Field name="shortDescription" label="Short description" error={errors.shortDescription} hint={form.shortDescription.length + "/180 characters"}>
                  <textarea {...attributes("shortDescription")} aria-describedby={errors.shortDescription ? "shortDescription-error" : "shortDescription-hint"} rows={2} maxLength={180} value={form.shortDescription} onChange={(event) => update("shortDescription", event.target.value)} className={inputClass} />
                </Field>
                <Field name="category" label="Category" error={errors.category}>
                  <select {...attributes("category")} value={form.category} onChange={(event) => update("category", event.target.value as ProjectInput["category"])} className={inputClass}>
                    <option value="">Choose a category</option>
                    {projectCategories.map((category) => <option key={category}>{category}</option>)}
                  </select>
                </Field>
                <Field name="role" label="Role (optional)" error={errors.role}>
                  <input {...attributes("role")} value={form.role} maxLength={120} onChange={(event) => update("role", event.target.value)} className={inputClass} />
                </Field>
              </section>
              <section className="space-y-3 border-t border-border pt-7">
                <h2 className="text-xl font-semibold">Description</h2>
                <label htmlFor="description" className="sr-only">Project description</label>
                <textarea {...attributes("description")} rows={9} maxLength={20000} value={form.description} onChange={(event) => update("description", event.target.value)} className={inputClass} />
                {errors.description && <p id="description-error" role="alert" className="text-sm text-red-700 dark:text-red-400">{errors.description}</p>}
              </section>
              <section className="space-y-3 border-t border-border pt-7">
                <h2 className="text-xl font-semibold">Technologies</h2>
                <label htmlFor="technology" className="text-sm text-muted">Add a technology</label>
                <div className="flex gap-2">
                  <input id="technology" value={technology} maxLength={60} onChange={(event) => setTechnology(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addTechnology(); } }} placeholder="Technology name" className={inputClass + " mt-0 min-w-0"} />
                  <button type="button" onClick={addTechnology} className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-md border border-border px-3 text-sm font-medium hover:bg-secondary"><Plus size={16} aria-hidden="true" /> Add</button>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {form.technologies.map((item) => <li key={item} className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary pl-3 text-sm">
                    {item}<button type="button" aria-label={"Remove " + item} onClick={() => update("technologies", form.technologies.filter((entry) => entry !== item))} className="grid size-9 place-items-center"><X size={15} aria-hidden="true" /></button>
                  </li>)}
                </ul>
                {errors.technologies && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{errors.technologies}</p>}
              </section>
              <section className="space-y-4 border-t border-border pt-7">
                <h2 className="text-xl font-semibold">Links</h2>
                {(["projectUrl", "repositoryUrl"] as const).map((name) => <Field key={name} name={name} label={name === "projectUrl" ? "Live project URL (optional)" : "Repository URL (optional)"} error={errors[name]}>
                  <input {...attributes(name)} type="url" value={form[name]} onChange={(event) => update(name, event.target.value)} placeholder="https://" className={inputClass} />
                </Field>)}
              </section>
              <section className="space-y-4 border-t border-border pt-7">
                <h2 className="text-xl font-semibold">Timeline</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {(["startDate", "endDate"] as const).map((name) => <Field key={name} name={name} label={name === "startDate" ? "Start date" : "End date"} error={errors[name]}>
                    <input {...attributes(name)} type="date" disabled={name === "endDate" && form.isOngoing} value={form[name]} onChange={(event) => update(name, event.target.value)} className={inputClass + " min-w-0 disabled:opacity-50"} />
                  </Field>)}
                </div>
                <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={form.isOngoing} onChange={(event) => setForm((previous) => ({ ...previous, isOngoing: event.target.checked, ...(event.target.checked ? { endDate: "" } : {}) }))} className="accent-focus" /> Currently ongoing</label>
              </section>
            </div>
            <aside className="space-y-7">
              <ImageFields mode="cover" {...imageProps} />
              <section className="space-y-4 border-t border-border pt-7">
                <h2 className="text-xl font-semibold">Publishing settings</h2>
                <p className="text-sm text-muted">Status · {form.status === "published" ? "Published" : "Draft"}</p>
                <Field name="displayOrder" label="Display order" error={errors.displayOrder} hint="Lower numbers appear first.">
                  <input {...attributes("displayOrder")} aria-describedby={errors.displayOrder ? "displayOrder-error" : "displayOrder-hint"} type="number" min={0} max={1000000} step={1} value={form.displayOrder} onChange={(event) => update("displayOrder", Number(event.target.value))} className={inputClass} />
                </Field>
              </section>
            </aside>
          </div>
          <div className="mt-9"><ImageFields mode="screenshots" {...imageProps} /></div>
          <div className="mt-9 flex flex-wrap gap-3 border-t border-border pt-6">
            <button type="submit" disabled={busy || uploading} className="motion-control min-h-11 rounded-md bg-foreground px-5 text-sm font-semibold text-background disabled:opacity-60">{busy ? "Saving…" : form.status === "published" ? "Save changes" : "Publish project"}</button>
            {form.status === "draft" && <button type="button" disabled={busy || uploading} onClick={() => void save("draft")} className="motion-control min-h-11 rounded-md border border-border px-5 text-sm font-semibold hover:bg-secondary disabled:opacity-60">Save draft</button>}
            <button type="button" onClick={cancel} disabled={busy || uploading} className="min-h-11 px-3 text-sm font-medium text-muted hover:text-foreground">Cancel</button>
          </div>
        </fieldset>
        <p role="status" className="mt-3 text-sm text-muted">{uploading ? "Uploading…" : ""}</p>
        {message && <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{message}</p>}
      </form>
      {discard && <ConfirmDialog title="Discard changes?" description="Your unsaved project changes will be lost." confirmLabel="Discard changes" destructive onCancel={() => setDiscard(false)} onConfirm={() => { if (pendingHref) router.push(pendingHref); else leave(); }} />}
    </div>
  );
}

