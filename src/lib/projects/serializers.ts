import "server-only";
import type { AdminProject, PublicProject, ProjectImage } from "@/types/project";
import type { ProjectDocument, StoredImage } from "./model";

const preview = (image: StoredImage): ProjectImage => ({ src: image.secureUrl, alt: image.alt, ...(image.caption ? { caption: image.caption } : {}) });
const selection = (image: StoredImage) => ({ assetId: image.assetId, alt: image.alt, caption: image.caption });

export function toAdmin(project: ProjectDocument): AdminProject {
  return {
    id: project._id.toHexString(), revision: project.revision, updatedAt: project.updatedAt.toISOString(),
    title: project.title, slug: project.slug, shortDescription: project.shortDescription,
    description: project.description, category: project.category, technologies: project.technologies,
    role: project.role, projectUrl: project.projectUrl, repositoryUrl: project.repositoryUrl,
    startDate: project.startDate, endDate: project.endDate, isOngoing: project.isOngoing,
    displayOrder: project.displayOrder, status: project.status,
    cover: project.coverImage ? selection(project.coverImage) : null,
    screenshots: project.screenshots.map(selection), confirmSlugChange: false,
    coverPreview: project.coverImage ? preview(project.coverImage) : undefined,
    screenshotPreviews: Object.fromEntries(project.screenshots.map((image) => [image.assetId, preview(image)])),
  };
}

function dateLabel(date: string) {
  return new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(date + "T00:00:00Z"));
}

export function toPublic(project: ProjectDocument): PublicProject {
  const dates = [project.startDate ? dateLabel(project.startDate) : "", project.isOngoing ? "Present" : project.endDate ? dateLabel(project.endDate) : ""].filter(Boolean);
  if (!project.category) throw new Error("Published project category is missing.");
  return {
    slug: project.slug, title: project.title, summary: project.shortDescription,
    description: project.description, category: project.category, technologies: project.technologies,
    role: project.role || undefined, timeline: dates.join(" – ") || undefined,
    cover: project.coverImage ? preview(project.coverImage) : undefined,
    screenshots: project.screenshots.map(preview),
    links: { github: project.repositoryUrl || undefined, live: project.projectUrl || undefined },
  };
}

