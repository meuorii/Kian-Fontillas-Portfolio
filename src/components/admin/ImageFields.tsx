"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import type { FieldErrors, ImageSelection, ProjectInput, ProjectImage, UploadResult } from "@/types/project";
import { adminRequest } from "./api";

export default function ImageFields({ mode, value, previews, onChange, busy, onBusy, errors }: {
  mode: "cover" | "screenshots";
  value: Pick<ProjectInput, "cover" | "screenshots">;
  previews: Record<string, ProjectImage>;
  onChange: (value: Pick<ProjectInput, "cover" | "screenshots">) => void;
  busy: boolean; onBusy: (busy: boolean) => void; errors: FieldErrors;
}) {
  const [images, setImages] = useState(previews);
  const [notice, setNotice] = useState("");
  const [uploadError, setUploadError] = useState("");
  async function upload(files: File[], kind: "cover" | "screenshots") {
    if (!files?.length || busy) return;
    const selected = Array.from(files);
    onBusy(true); setUploadError(""); setNotice("");
    let screenshots = [...value.screenshots];
    try {
      for (const [index, file] of selected.entries()) {
        setNotice(kind === "screenshots"
          ? `Uploading screenshot ${index + 1} of ${selected.length}…`
          : "Uploading cover image…");
        const form = new FormData();
        form.set("image", file);
        const result = await adminRequest<UploadResult>("/api/admin/uploads", { method: "POST", body: form });
        setImages((previous) => ({ ...previous, [result.assetId]: { src: result.src, alt: "" } }));
        const selection: ImageSelection = { assetId: result.assetId, caption: "" };
        if (kind === "cover") onChange({ cover: selection, screenshots });
        else {
          screenshots = [...screenshots, selection];
          onChange({ cover: value.cover, screenshots });
        }
      }
      setNotice(kind === "screenshots"
        ? `Uploaded ${selected.length} screenshot${selected.length === 1 ? "" : "s"}.`
        : "Cover image uploaded.");
    } catch (error) {
      setNotice("");
      setUploadError(error instanceof Error ? error.message : "Upload failed.");
    } finally { onBusy(false); }
  }

  function preview(selection: ImageSelection) {
    const image = images[selection.assetId];
    return image ? <div className="relative aspect-[16/10] overflow-hidden rounded-md border border-border bg-secondary">
      <Image src={image.src} alt="" fill sizes="(max-width: 767px) 80vw, 320px" className="object-contain" />
    </div> : null;
  }
  function reorder(index: number, offset: number) {
    const screenshots = [...value.screenshots];
    const target = index + offset;
    if (target < 0 || target >= screenshots.length) return;
    [screenshots[index], screenshots[target]] = [screenshots[target], screenshots[index]];
    onChange({ cover: value.cover, screenshots });
  }
  function updateScreenshot(index: number, caption: string) {
    const screenshots = value.screenshots.map((screenshot, screenshotIndex) =>
      screenshotIndex === index ? { ...screenshot, caption } : screenshot
    );
    onChange({ cover: value.cover, screenshots });
  }
  const fileControl = (kind: "cover" | "screenshots") => <label className={`motion-control inline-flex min-h-11 cursor-pointer items-center rounded-md border border-border px-3 text-sm font-medium focus-within:outline-2 focus-within:outline-focus ${busy ? "opacity-60" : "hover:bg-secondary"}`}>
    {kind === "cover" ? (value.cover ? "Replace cover" : "Upload cover") : "Add screenshots"}
    <input id={kind === "cover" && value.cover ? "cover-upload" : kind} type="file" accept="image/jpeg,image/png,image/webp" multiple={kind === "screenshots"} disabled={busy}
      className="sr-only" onChange={(event) => { const files = Array.from(event.currentTarget.files || []); event.currentTarget.value = ""; void upload(files, kind); }} />
  </label>;
  return (
    <>
      {mode === "cover" && <section className="space-y-3">
        <h2 className="text-xl font-semibold">Cover image</h2>
        {value.cover && <>
          {preview(value.cover)}
        </>}
        <div className="flex flex-wrap gap-2">
          {fileControl("cover")}
          {value.cover && <button type="button" disabled={busy} onClick={() => onChange({ cover: null, screenshots: value.screenshots })} className="min-h-11 px-2 text-sm text-muted hover:text-foreground">Remove cover</button>}
        </div>
        {errors.cover && <p className="text-sm text-red-700 dark:text-red-400">{errors.cover}</p>}
        <p className="text-xs text-muted">JPEG, PNG or WebP. Maximum 5 MB.</p>
      </section>}
      {mode === "screenshots" && <section className="space-y-4 border-t border-border pt-7">
        <h2 className="text-xl font-semibold">Screenshots</h2>
        {fileControl("screenshots")}
        {errors.screenshots && <p className="text-sm text-red-700 dark:text-red-400">{errors.screenshots}</p>}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {value.screenshots.map((item, index) => <div key={item.assetId} className="min-w-0 space-y-2">
            {preview(item)}
            <label className="block text-sm text-muted">Caption (optional)
              <input maxLength={300} value={item.caption} onChange={(event) => updateScreenshot(index, event.target.value)} className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2.5 text-foreground" />
            </label>
            <div className="flex items-center gap-1">
              <button type="button" aria-label="Move screenshot earlier" disabled={busy || index === 0} onClick={() => reorder(index, -1)} className="grid size-11 place-items-center rounded-md border border-border disabled:opacity-40"><ArrowUp size={17} aria-hidden="true" /></button>
              <button type="button" aria-label="Move screenshot later" disabled={busy || index === value.screenshots.length - 1} onClick={() => reorder(index, 1)} className="grid size-11 place-items-center rounded-md border border-border disabled:opacity-40"><ArrowDown size={17} aria-hidden="true" /></button>
              <button type="button" aria-label="Remove screenshot" disabled={busy} onClick={() => onChange({ cover: value.cover, screenshots: value.screenshots.filter((_, i) => i !== index) })} className="grid size-11 place-items-center rounded-md border border-border"><X size={17} aria-hidden="true" /></button>
            </div>
          </div>)}
        </div>
      </section>}
      <div role="status" className="text-sm text-muted">{notice}</div>
      {uploadError && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{uploadError}</p>}
    </>
  );
}

