import Link from "next/link";

export default function ProjectsUnavailable() {
  return (
    <div role="alert" className="public-container public-section-space">
      <p className="text-lg font-medium">Projects are temporarily unavailable.</p>
      <p className="mt-2 text-muted">Please try again in a little while.</p>
      <Link href="/projects" prefetch={false} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">Try again</Link>
    </div>
  );
}

