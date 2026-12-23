import Link from "next/link";

export default function NotFound() {
  return (
    <div className="public-container py-20">
      <h1 className="text-4xl font-semibold tracking-[-0.035em]">Page not found</h1>
      <p className="mt-4 text-muted">The page you requested could not be found.</p>
      <Link href="/projects" className="mt-5 inline-flex min-h-11 items-center font-medium underline underline-offset-4">Back to Projects</Link>
    </div>
  );
}

