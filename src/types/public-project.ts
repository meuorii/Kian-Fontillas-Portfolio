export type ProjectCategory = "Web Application" | "Mobile Application";

export interface ProjectImage {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  caption?: string;
}

export interface PublicProject {
  slug: string;
  title: string;
  summary: string;
  category: ProjectCategory;
  cover?: ProjectImage;
  description: string;
  contribution?: string;
  technologies: string[];
  screenshots?: ProjectImage[];
  role?: string;
  timeline?: string;
  links?: { github?: string; live?: string };
}

