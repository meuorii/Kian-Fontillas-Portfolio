import Hero from "@/components/home/Hero";
import AboutTools from "@/components/home/AboutTools";
import ProjectCarousel from "@/components/home/SelectedWork";
import ContactSection from "@/components/contact/ContactSection";
import ProjectsUnavailable from "@/components/projects/ProjectsUnavailable";
import { getPublishedProjects } from "@/lib/projects/repository";

export const dynamic = "force-dynamic";

export default async function Home() {
  let projects;
  try { projects = await getPublishedProjects(); } catch { projects = null; }
  return (
    <>
      <Hero />
      <AboutTools />
      {projects ? <ProjectCarousel projects={projects} /> : <ProjectsUnavailable />}
      <ContactSection />
    </>
  );
}

