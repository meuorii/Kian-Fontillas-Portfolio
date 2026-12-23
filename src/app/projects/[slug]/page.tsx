import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectDetail from "@/components/projects/ProjectDetail";
import ProjectsUnavailable from "@/components/projects/ProjectsUnavailable";
import { getPublishedProjectPage } from "@/lib/projects/repository";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
const loadPage = cache(getPublishedProjectPage);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  let result;
  try { result = await loadPage(slug); } catch { return { title: "Projects | Kian Fontillas" }; }
  if (!result) return { title: "Project not found" };
  const project = result.project;
  return {
    title: project.title + " | Kian Fontillas", description: project.summary,
    openGraph: { title: project.title, description: project.summary, ...(project.cover ? { images: [{ url: project.cover.src, alt: project.cover.alt }] } : {}) },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  let result;
  try { result = await loadPage(slug); } catch { return <ProjectsUnavailable />; }
  if (!result) notFound();
  return <ProjectDetail key={result.project.slug} project={result.project} nextProject={result.nextProject} />;
}

