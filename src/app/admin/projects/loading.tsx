export default function Loading() {
  return <div role="status" aria-label="Loading project management" className="public-container space-y-5 py-14">
    <div className="h-5 w-32 rounded bg-secondary" />
    <div className="h-10 w-64 max-w-full rounded bg-secondary" />
    <div className="h-5 w-48 max-w-full rounded bg-secondary" />
    <div className="h-24 rounded-md border border-border bg-surface" />
  </div>;
}

