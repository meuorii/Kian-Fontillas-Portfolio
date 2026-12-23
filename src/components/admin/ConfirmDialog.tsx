"use client";

import { useEffect, useRef } from "react";

export default function ConfirmDialog({ title, description, confirmLabel, busy = false, destructive = false, onCancel, onConfirm }: {
  title: string; description: string; confirmLabel: string; busy?: boolean; destructive?: boolean;
  onCancel: () => void; onConfirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog?.showModal();
    return () => { dialog?.close(); previous?.focus(); };
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="confirm-title" aria-describedby="confirm-description"
      onCancel={(event) => { event.preventDefault(); if (!busy) onCancel(); }}
      className="dialog-appear m-auto w-[calc(100%-2.5rem)] max-w-md rounded-lg border border-border bg-surface p-6 text-foreground backdrop:bg-black/45">
      <h2 id="confirm-title" className="text-xl font-semibold">{title}</h2>
      <p id="confirm-description" className="mt-3 leading-7 text-muted">{description}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button type="button" autoFocus disabled={busy} onClick={onCancel} className="motion-control min-h-11 rounded-md border border-border px-4 text-sm font-medium hover:bg-secondary">Cancel</button>
        <button type="button" disabled={busy} onClick={onConfirm} className={`motion-control min-h-11 rounded-md px-4 text-sm font-semibold disabled:opacity-60 ${destructive ? "border border-red-700 text-red-700 hover:bg-red-700 hover:text-white dark:border-red-400 dark:text-red-400 dark:hover:bg-red-950" : "bg-foreground text-background"}`}>{busy ? "Working…" : confirmLabel}</button>
      </div>
    </dialog>
  );
}

