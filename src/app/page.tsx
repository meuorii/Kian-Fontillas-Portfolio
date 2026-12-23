import Hero from "@/components/home/Hero";
import ProjectCarousel from "@/components/home/SelectedWork";
import ContactSection from "@/components/contact/ContactSection";
import { publishedProjects } from "@/data/published-projects";

export default function Home() {
  return (
    <>
      <Hero />
      <ProjectCarousel projects={publishedProjects} />
      <ContactSection />
    </>
  );
}

