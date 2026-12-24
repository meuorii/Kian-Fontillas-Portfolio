import "server-only";
import type { AdminProject, PublicProject, ProjectImage } from "@/types/project";
import type { ProjectDocument, StoredImage } from "./model";

const normalizedText = (value: string) => value.replace(/\s+/g, " ").trim();
const cleanLabel = (value: string) => normalizedText(value).replace(/[.!?…,:;]+$/u, "").trim();
const existingAlt = (image: StoredImage) => {
  const alt = typeof image.alt === "string" ? normalizedText(image.alt) : "";
  return /[\p{L}\p{N}]/u.test(alt) ? alt : "";
};
const imageCaption = (image: StoredImage) => typeof image.caption === "string" ? image.caption : "";
const coverAlt = (image: StoredImage, title: string) => existingAlt(image) || `Cover image for ${cleanLabel(title)}`;
const screenshotAlt = (image: StoredImage, title: string, index: number) => {
  const alt = existingAlt(image);
  if (alt) return alt;
  const caption = cleanLabel(imageCaption(image).replace(/^[\s:;,.!?…]+/u, ""));
  return `Screenshot ${index + 1} for ${cleanLabel(title)}${caption ? `: ${caption}` : ""}`;
};
const preview = (image: StoredImage, alt: string, includeDimensions = false): ProjectImage => ({
  src: image.secureUrl, alt, ...(includeDimensions ? { width: image.width, height: image.height } : {}),
  ...(imageCaption(image) ? { caption: imageCaption(image) } : {}),
});
const selection = (image: StoredImage) => ({ assetId: image.assetId, ...(existingAlt(image) ? { alt: image.alt } : {}), caption: imageCaption(image) });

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
    coverPreview: project.coverImage ? preview(project.coverImage, coverAlt(project.coverImage, project.title)) : undefined,
    screenshotPreviews: Object.fromEntries(project.screenshots.map((image, index) => [image.assetId, preview(image, screenshotAlt(image, project.title, index))])),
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
    cover: project.coverImage ? preview(project.coverImage, coverAlt(project.coverImage, project.title), true) : undefined,
    screenshots: project.screenshots.map((image, index) => preview(image, screenshotAlt(image, project.title, index), true)),
    links: { github: project.repositoryUrl || undefined, live: project.projectUrl || undefined },
  };
}

