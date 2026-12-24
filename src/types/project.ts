import type { ProjectCategory, ProjectImage, PublicProject } from "./public-project";

export const projectCategories = ["Web Application", "Mobile Application"] as const satisfies readonly ProjectCategory[];
export type ProjectStatus = "draft" | "published";

export interface ImageSelection {
  assetId: string;
  alt?: string;
  caption: string;
}

export interface ProjectInput {
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: ProjectCategory | "";
  technologies: string[];
  role: string;
  projectUrl: string;
  repositoryUrl: string;
  startDate: string;
  endDate: string;
  isOngoing: boolean;
  displayOrder: number;
  status: ProjectStatus;
  cover: ImageSelection | null;
  screenshots: ImageSelection[];
  confirmSlugChange: boolean;
}

export interface AdminProject extends ProjectInput {
  id: string;
  revision: number;
  updatedAt: string;
  coverPreview?: ProjectImage;
  screenshotPreviews: Record<string, ProjectImage>;
}

export type FieldErrors = Record<string, string>;
export type ApiError = { error: string; fields?: FieldErrors };
export type UploadResult = { assetId: string; src: string; width: number; height: number };

export function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/g, "");
}

export function emptyProject(): ProjectInput {
  return {
    title: "", slug: "", shortDescription: "", description: "", category: "",
    technologies: [], role: "", projectUrl: "", repositoryUrl: "", startDate: "",
    endDate: "", isOngoing: false, displayOrder: 0, status: "draft",
    cover: null, screenshots: [], confirmSlugChange: false,
  };
}

export function toProjectInput(project: AdminProject): ProjectInput {
  const { title, slug, shortDescription, description, category, technologies, role, projectUrl,
    repositoryUrl, startDate, endDate, isOngoing, displayOrder, status, cover, screenshots } = project;
  return { title, slug, shortDescription, description, category, technologies, role, projectUrl,
    repositoryUrl, startDate, endDate, isOngoing, displayOrder, status, cover, screenshots, confirmSlugChange: false };
}

export type { ProjectCategory, ProjectImage, PublicProject };

