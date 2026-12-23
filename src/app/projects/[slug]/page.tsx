import { notFound } from "next/navigation";
import ProjectDetail from "@/components/projects/ProjectDetail";
import { publishedProjects } from "@/data/published-projects";

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = publishedProjects.findIndex((project) => project.slug === slug);
  if (index < 0) notFound();
  const project = publishedProjects[index];
  const nextProject = index + 1 < publishedProjects.length ? publishedProjects[index + 1] : undefined;
  return <ProjectDetail project={project} nextProject={nextProject} />;
}

