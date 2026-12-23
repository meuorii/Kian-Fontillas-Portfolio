import "server-only";
import { ObjectId, MongoServerError } from "mongodb";
import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getDatabase } from "@/lib/mongodb";
import type { AdminProject, ProjectInput, PublicProject } from "@/types/project";
import type { ProjectDocument, StoredImage } from "./model";
import { attachClaims, cleanAsset, projectImages, releaseClaims, resolveImages } from "./assets";
import { toAdmin, toPublic } from "./serializers";
import { ProjectError, validateProject } from "./validation";

async function collection() {
  return (await getDatabase()).collection<ProjectDocument>("projects");
}

function objectId(id: string) {
  if (!/^[a-f0-9]{24}$/i.test(id)) throw new ProjectError(400, "Invalid project ID.");
  return new ObjectId(id);
}

async function requireUniqueIndex() {
  const projects = await collection();
  try {
    const indexes = await projects.listIndexes().toArray();
    const uniqueSlug = indexes.some((index) => Object.keys(index.key).length === 1 && index.key.slug === 1 && index.unique === true);
    const uniqueCreation = indexes.some((index) => index.name === "unique_creation_key" && index.unique === true);
    if (uniqueSlug && uniqueCreation) return;
  } catch (error) {
    if (!(error instanceof MongoServerError) || error.code !== 26) throw error;
  }
  throw new ProjectError(503, "Initialize the project indexes before saving. See the setup guide.");
}

function refresh(...slugs: string[]) {
  revalidatePath("/");
  revalidatePath("/projects");
  for (const slug of new Set(slugs)) revalidatePath("/projects/" + slug);
}

export async function getPublishedProjects(): Promise<PublicProject[]> {
  const docs = await (await collection()).find({ status: "published" })
    .sort({ displayOrder: 1, createdAt: 1, _id: 1 }).toArray();
  return docs.map(toPublic);
}

export async function getPublishedProjectPage(slug: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) return null;
  const projects = await collection();
  const doc = await projects.findOne({ slug, status: "published" });
  if (!doc) return null;
  const next = await projects.findOne({
    status: "published",
    $or: [
      { displayOrder: { $gt: doc.displayOrder } },
      { displayOrder: doc.displayOrder, createdAt: { $gt: doc.createdAt } },
      { displayOrder: doc.displayOrder, createdAt: doc.createdAt, _id: { $gt: doc._id } },
    ],
  }, { sort: { displayOrder: 1, createdAt: 1, _id: 1 } });
  return { project: toPublic(doc), nextProject: next ? toPublic(next) : undefined };
}

export async function getAdminProjects(): Promise<AdminProject[]> {
  const docs = await (await collection()).find().sort({ updatedAt: -1, _id: 1 }).toArray();
  return docs.map(toAdmin);
}

export async function getAdminProjectById(id: string) {
  const doc = await (await collection()).findOne({ _id: objectId(id) });
  if (!doc) throw new ProjectError(404, "Project not found.");
  return toAdmin(doc);
}

async function cleanupRemoved(previous: StoredImage[], next: StoredImage[]) {
  const kept = new Set(next.map((image) => image.assetId));
  let pending = false;
  for (const image of previous) {
    if (!kept.has(image.assetId)) {
      try { if (!(await cleanAsset(image.assetId))) pending = true; } catch { pending = true; }
    }
  }
  return pending;
}

async function makeFields(input: ProjectInput, previous: ProjectDocument | null, id: ObjectId) {
  const selections = [...(input.cover ? [input.cover] : []), ...input.screenshots];
  const { images, claimed } = await resolveImages(selections, previous, id);
  const coverImage = input.cover ? images[0] : null;
  const screenshots = images.slice(input.cover ? 1 : 0);
  return {
    claimed,
    fields: {
      title: input.title, slug: input.slug, shortDescription: input.shortDescription,
      description: input.description, category: input.category, technologies: input.technologies,
      role: input.role, projectUrl: input.projectUrl, repositoryUrl: input.repositoryUrl,
      startDate: input.startDate, endDate: input.endDate, isOngoing: input.isOngoing,
      displayOrder: input.displayOrder, status: input.status, coverImage, screenshots,
    },
  };
}

export async function saveProject(raw: unknown, id?: string, revision?: number, creationKey?: string) {
  const input = validateProject(raw);
  await requireUniqueIndex();
  const projects = await collection();
  if (!id && (!creationKey || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(creationKey))) {
    throw new ProjectError(400, "A valid creation request key is required.");
  }
  const creationHash = !id ? createHash("sha256").update(JSON.stringify(input)).digest("hex") : undefined;
  if (!id && creationKey) {
    const existing = await projects.findOne({ creationKey });
    if (existing) {
      if (existing.creationHash !== creationHash) throw new ProjectError(409, "This creation request was already saved. Reload the project list.");
      return { project: toAdmin(existing), cleanupPending: false };
    }
  }
  const previous = id ? await projects.findOne({ _id: objectId(id) }) : null;
  if (id && !previous) throw new ProjectError(404, "Project not found.");
  if (previous && (!Number.isSafeInteger(revision) || previous.revision !== revision)) {
    throw new ProjectError(409, "This project changed. Reload it before saving.");
  }
  if (previous?.status === "published" && previous.slug !== input.slug && !input.confirmSlugChange) {
    throw new ProjectError(400, "Confirm the published URL change.", { slug: "Confirm the URL change before saving." });
  }
  const ownerId = previous?._id ?? new ObjectId();
  const duplicate = await projects.findOne({ slug: input.slug, _id: { $ne: ownerId } }, { projection: { _id: 1 } });
  if (duplicate) {
    if (!id && creationKey) {
      const existing = await projects.findOne({ creationKey });
      if (existing && existing.creationHash === creationHash) return { project: toAdmin(existing), cleanupPending: false };
    }
    throw new ProjectError(409, "This slug is already in use.", { slug: "Choose a different slug." });
  }
  const { fields, claimed } = await makeFields(input, previous, ownerId);
  const now = new Date();
  let saved: ProjectDocument;
  try {
    if (previous) {
      const result = await projects.findOneAndUpdate(
        { _id: ownerId, revision: previous.revision },
        { $set: { ...fields, updatedAt: now }, $inc: { revision: 1 } },
        { returnDocument: "after" },
      );
      if (!result) {
        await releaseClaims(claimed, ownerId);
        throw new ProjectError(409, "This project changed. Reload it before saving.");
      }
      saved = result;
    } else {
      saved = { _id: ownerId, ...fields, creationKey, creationHash, revision: 1, createdAt: now, updatedAt: now };
      await projects.insertOne(saved);
    }
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      await releaseClaims(claimed, ownerId);
      if (!id && creationKey) {
        const existing = await projects.findOne({ creationKey });
        if (existing && existing.creationHash === creationHash) return { project: toAdmin(existing), cleanupPending: false };
      }
      throw new ProjectError(409, "This slug is already in use.", { slug: "Choose a different slug." });
    }
    // An uncertain write may have committed. Leave reservations for reference-aware cleanup.
    throw error;
  }
  await attachClaims(claimed, ownerId).catch(() => {});
  const pending = previous ? await cleanupRemoved(projectImages(previous), projectImages(saved)) : false;
  refresh(...(previous ? [previous.slug, saved.slug] : [saved.slug]));
  return { project: toAdmin(saved), cleanupPending: pending };
}

export async function removeProject(id: string, revision: number) {
  const projects = await collection();
  const _id = objectId(id);
  const previous = await projects.findOne({ _id });
  if (!previous) throw new ProjectError(404, "Project not found.");
  if (!Number.isSafeInteger(revision) || previous.revision !== revision) throw new ProjectError(409, "This project changed. Reload it before deleting.");
  const result = await projects.deleteOne({ _id, revision });
  if (!result.deletedCount) throw new ProjectError(409, "This project changed. Reload it before deleting.");
  const cleanupPending = await cleanupRemoved(projectImages(previous), []);
  refresh(previous.slug);
  return { cleanupPending };
}

