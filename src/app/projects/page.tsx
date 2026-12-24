import type { Metadata } from "next";
import ProjectFilters from "@/components/projects/ProjectFilters";
import ProjectsUnavailable from "@/components/projects/ProjectsUnavailable";
import { getPublishedProjects } from "@/lib/projects/repository";

export const metadata: Metadata = { title: "Projects | Kian Fontillas" };
export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  let projects;
  try { projects = await getPublishedProjects(); } catch { return <ProjectsUnavailable />; }
  return (
    <div className="public-container pt-14 pb-20 sm:pt-20 sm:pb-28">
      <div className="page-enter mb-8 grid gap-4 sm:mb-11 md:grid-cols-[minmax(0,1fr)_minmax(17rem,0.72fr)] md:items-end md:gap-10">
        <h1 className="text-[clamp(2.5rem,6vw,5rem)] font-semibold leading-[1.05] tracking-[-0.04em]">Projects</h1>
        <p className="max-w-[38ch] text-base leading-7 text-muted sm:text-lg md:justify-self-end">A collection of web and mobile applications I&apos;ve worked on.</p>
      </div>
      <ProjectFilters projects={projects} />
    </div>
  );
}

