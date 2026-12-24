import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import ScrollEntrance from "@/components/site/ScrollEntrance";
import ProjectCover from "./ProjectCover";
import ProjectGallery from "./ProjectGallery";
import TechnologyIcon from "@/components/technology/TechnologyIcon";
import { findTechnology } from "@/data/technology-catalog";
import type { PublicProject } from "@/types/public-project";

export default function ProjectDetail({ project, nextProject }: { project: PublicProject; nextProject?: PublicProject }) {
  const metadata = [
    { label: "Role", value: project.role },
    { label: "Timeline", value: project.timeline },
    { label: "Category", value: project.category },
  ].filter((item) => item.value);
  const links = [
    { label: "GitHub", href: project.links?.github },
    { label: "Live Demo", href: project.links?.live },
  ].filter((item) => item.href);

  return (
    <article className="public-container pt-10 pb-20 sm:pt-14 sm:pb-28">
      <Link href="/projects" className="content-enter back-enter motion-control inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted hover:text-foreground"><ArrowLeft size={16} aria-hidden="true" /> Back to Projects</Link>
      <header className="page-enter enter-delay-1 mt-6 mb-8 max-w-[850px]">
        <h1 className="break-words text-[clamp(2.25rem,5vw,4.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]">{project.title}</h1>
        {project.summary && <p className="mt-4 max-w-[65ch] text-lg leading-8 text-muted">{project.summary}</p>}
      </header>
      {project.cover && <div className="media-enter enter-delay-2"><ProjectCover image={project.cover} sizes="(max-width: 767px) 100vw, 85vw" /></div>}
      <ScrollEntrance><dl className="mt-7 grid gap-4 border-y border-border py-5 sm:grid-cols-3">
        {metadata.map(({ label, value }) => <div key={label} className="min-w-0 sm:border-l sm:border-border sm:pl-5 sm:first:border-0 sm:first:pl-0">
          <dt className="font-mono text-xs text-muted">{label}</dt>
          <dd className="mt-1 break-words text-base">{value}</dd>
        </div>)}
      </dl></ScrollEntrance>
      <div className="mt-10 max-w-[70ch] space-y-9">
        <section><ScrollEntrance>
          <h2 className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">Project Overview</h2>
          <p className="mt-3 whitespace-pre-line leading-7 text-muted">{project.description}</p>
        </ScrollEntrance></section>
        {project.contribution && <section><ScrollEntrance>
          <h2 className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">My Contribution</h2>
          <p className="mt-3 whitespace-pre-line leading-7 text-muted">{project.contribution}</p>
        </ScrollEntrance></section>}
        {project.technologies.length > 0 && <section><ScrollEntrance>
          <h2 className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">Technologies</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.technologies.map((technology, index) => {
              const displayName = findTechnology(technology)?.label ?? technology;
              return <li key={`${technology}-${index}`} className="inline-flex min-h-10 min-w-0 max-w-full items-center gap-2 rounded-md border border-border bg-secondary px-3 py-2 text-sm">
                <TechnologyIcon name={displayName} size={22} />
                <span className="min-w-0 break-words">{displayName}</span>
              </li>;
            })}
          </ul>
        </ScrollEntrance></section>}
      </div>
      {!!project.screenshots?.length && <ScrollEntrance><ProjectGallery images={project.screenshots} /></ScrollEntrance>}
      {links.length > 0 && <section className="mt-12"><ScrollEntrance>
        <h2 className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">Project Links</h2>
        <div className="mt-3 flex flex-wrap gap-5">
          {links.map(({ label, href }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="group motion-control inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:underline">{label} <ArrowUpRight size={16} aria-hidden="true" className="motion-arrow" /></a>)}
        </div>
      </ScrollEntrance></section>}
      {nextProject && <nav aria-label="Next project" className="mt-12 border-t border-border pt-6"><ScrollEntrance>
        <p className="font-mono text-xs text-muted">Next Project</p>
        <Link href={`/projects/${encodeURIComponent(nextProject.slug)}`} className="group motion-control mt-1 inline-flex min-h-11 items-center gap-2 text-lg font-semibold hover:underline">{nextProject.title} <ArrowUpRight size={18} aria-hidden="true" className="motion-arrow" /></Link>
      </ScrollEntrance></nav>}
    </article>
  );
}

