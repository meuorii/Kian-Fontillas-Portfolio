import "server-only";
import { projectCategories, type ProjectInput, type ImageSelection, type FieldErrors } from "@/types/project";

export class ProjectError extends Error {
  constructor(public status: number, message: string, public fields?: FieldErrors) {
    super(message);
  }
}

const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const assetIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function validUrl(value: string) {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && !!url.hostname && !url.username && !url.password;
  } catch { return false; }
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateProject(raw: unknown): ProjectInput {
  if (!record(raw)) throw new ProjectError(400, "Invalid project data.");
  const errors: FieldErrors = {};
  const allowed = new Set(["title", "slug", "shortDescription", "description", "category", "technologies", "role", "projectUrl", "repositoryUrl", "startDate", "endDate", "isOngoing", "displayOrder", "status", "cover", "screenshots", "confirmSlugChange"]);
  if (Object.keys(raw).some((key) => !allowed.has(key))) throw new ProjectError(400, "Unexpected project fields.");

  const string = (key: string, max: number, multiline = false) => {
    const value = raw[key];
    if (typeof value !== "string") { errors[key] = "Enter text."; return ""; }
    const cleaned = multiline ? value.trim().replace(/\r\n/g, "\n") : value.trim().replace(/\s+/g, " ");
    if (cleaned.length > max) errors[key] = "Use at most " + max + " characters.";
    return cleaned;
  };
  const title = string("title", 120);
  const slug = string("slug", 80);
  const shortDescription = string("shortDescription", 180);
  const description = string("description", 20000, true);
  const category = string("category", 40);
  const role = string("role", 120);
  const projectUrl = string("projectUrl", 2048);
  const repositoryUrl = string("repositoryUrl", 2048);
  const startDate = string("startDate", 10);
  const endDate = string("endDate", 10);
  if (!title) errors.title = "Enter a project title.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) errors.slug = "Use lowercase letters, numbers and single hyphens.";
  if (category && !projectCategories.some((item) => item === category)) errors.category = "Choose a valid category.";
  if (raw.status !== "draft" && raw.status !== "published") errors.status = "Choose a valid status.";
  if (typeof raw.isOngoing !== "boolean") errors.isOngoing = "Choose whether the project is ongoing.";
  if (typeof raw.confirmSlugChange !== "boolean") errors.slug = "Invalid slug confirmation.";
  if (typeof raw.displayOrder !== "number" || !Number.isSafeInteger(raw.displayOrder) || raw.displayOrder < 0 || raw.displayOrder > 1000000) errors.displayOrder = "Enter a whole number from 0 to 1000000.";
  if (projectUrl && !validUrl(projectUrl)) errors.projectUrl = "Enter a valid HTTP or HTTPS URL.";
  if (repositoryUrl && !validUrl(repositoryUrl)) errors.repositoryUrl = "Enter a valid HTTP or HTTPS URL.";
  if (startDate && !validDate(startDate)) errors.startDate = "Enter a valid date.";
  if (endDate && !validDate(endDate)) errors.endDate = "Enter a valid date.";
  if (!raw.isOngoing && startDate && endDate && endDate < startDate) errors.endDate = "End date must follow the start date.";

  const technologies: string[] = [];
  if (!Array.isArray(raw.technologies) || raw.technologies.length > 30) errors.technologies = "Use at most 30 technologies.";
  else for (const item of raw.technologies) {
    if (typeof item !== "string" || item.trim().length > 60) { errors.technologies = "Use short technology names."; continue; }
    const value = item.trim().replace(/\s+/g, " ");
    if (value && !technologies.some((entry) => entry.toLowerCase() === value.toLowerCase())) technologies.push(value);
  }

  const image = (value: unknown, key: string): ImageSelection | null => {
    if (!record(value) || Object.keys(value).some((field) => !["assetId", "alt", "caption"].includes(field)) ||
        typeof value.assetId !== "string" || !assetIdPattern.test(value.assetId) ||
        typeof value.alt !== "string" || typeof value.caption !== "string") {
      errors[key] = "Select a valid uploaded image."; return null;
    }
    const alt = value.alt.trim().replace(/\s+/g, " ");
    const caption = value.caption.trim();
    if (alt.length > 200 || caption.length > 300) errors[key] = "Image text is too long.";
    return { assetId: value.assetId, alt, caption };
  };
  const cover = raw.cover === null ? null : image(raw.cover, "cover");
  const screenshots: ImageSelection[] = [];
  if (!Array.isArray(raw.screenshots) || raw.screenshots.length > 10) errors.screenshots = "Use at most 10 screenshots.";
  else raw.screenshots.forEach((item, index) => {
    const parsed = image(item, "screenshots." + index);
    if (parsed) screenshots.push(parsed);
  });
  const ids = [...(cover ? [cover.assetId] : []), ...screenshots.map((item) => item.assetId)];
  if (new Set(ids).size !== ids.length) errors.screenshots = "Each image can be used only once.";
  if (raw.status === "published") {
    if (!shortDescription) errors.shortDescription = "Enter a short description.";
    if (!description) errors.description = "Enter a description.";
    if (!category) errors.category = "Choose a category.";
    if (!cover || !cover.alt) errors.cover = "Upload a cover and provide alt text.";
    screenshots.forEach((item, index) => { if (!item.alt) errors["screenshots." + index] = "Enter alt text."; });
  }
  if (Object.keys(errors).length) throw new ProjectError(400, "Check the highlighted fields.", errors);
  return {
    title, slug, shortDescription, description, category: category as ProjectInput["category"], technologies,
    role, projectUrl, repositoryUrl, startDate, endDate: raw.isOngoing ? "" : endDate,
    isOngoing: raw.isOngoing as boolean, displayOrder: raw.displayOrder as number,
    status: raw.status as ProjectInput["status"], cover, screenshots, confirmSlugChange: raw.confirmSlugChange as boolean,
  };
}

