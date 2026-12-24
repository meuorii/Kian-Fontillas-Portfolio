import "server-only";
import { randomUUID } from "node:crypto";
import type { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import { destroyImage, imageFormat, maxImageBytes, requireCloudinaryConfig, uploadImage } from "@/lib/cloudinary";
import type { UploadResult } from "@/types/project";
import type { AssetDocument, ProjectDocument, StoredImage } from "./model";
import { ProjectError } from "./validation";

export async function uploadProjectImage(file: File): Promise<UploadResult> {
  if (file.size > maxImageBytes) throw new ProjectError(413, "Images must be 5 MB or smaller.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const format = imageFormat(bytes);
  if (!format || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new ProjectError(400, "Choose a JPEG, PNG or WebP image.");
  }
  requireCloudinaryConfig();
  const db = await getDatabase();
  const assets = db.collection<AssetDocument>("project_assets");
  const assetId = randomUUID();
  const publicId = "kian-portfolio/projects/" + assetId;
  const now = new Date();
  await assets.insertOne({ _id: assetId, publicId, state: "staged", createdAt: now, updatedAt: now });
  try {
    const result = await uploadImage(bytes, publicId);
    const url = new URL(result.secure_url);
    if (result.public_id !== publicId || url.protocol !== "https:" || url.hostname !== "res.cloudinary.com" ||
        !result.width || !result.height || !["jpg", "jpeg", "png", "webp"].includes(result.format)) {
      throw new Error("Invalid image response.");
    }
    const image = { assetId, publicId, secureUrl: result.secure_url, width: result.width, height: result.height, format: result.format };
    await assets.updateOne({ _id: assetId, state: "staged" }, { $set: { image, updatedAt: new Date() } });
    return { assetId, src: image.secureUrl, width: image.width, height: image.height };
  } catch {
    await assets.updateOne({ _id: assetId }, { $set: { state: "deleting", updatedAt: new Date() } }).catch(() => {});
    await cleanAsset(assetId).catch(() => {});
    throw new ProjectError(503, "Image upload failed. Please try again.");
  }
}

export function projectImages(project: Pick<ProjectDocument, "coverImage" | "screenshots">): StoredImage[] {
  return [...(project.coverImage ? [project.coverImage] : []), ...project.screenshots];
}

// Only freshly staged assets can be claimed. Existing images must already belong to this project.
export async function resolveImages(
  selections: { assetId: string; alt?: string; caption: string }[],
  current: ProjectDocument | null,
  ownerId: ObjectId,
) {
  const db = await getDatabase();
  const assets = db.collection<AssetDocument>("project_assets");
  const existing = new Map((current ? projectImages(current) : []).map((image) => [image.assetId, image]));
  const claimed: string[] = [];
  const images: StoredImage[] = [];
  try {
    for (const selection of selections) {
      let image = existing.get(selection.assetId);
      if (!image) {
        const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const asset = await assets.findOneAndUpdate(
          { _id: selection.assetId, state: "staged", createdAt: { $gte: cutoff }, image: { $exists: true } },
          { $set: { state: "reserved", ownerId, updatedAt: new Date() } },
          { returnDocument: "after" },
        );
        if (!asset?.image) throw new ProjectError(400, "An image is unavailable. Upload it again.", { cover: "Check the selected images.", screenshots: "Check the selected images." });
        claimed.push(asset._id);
        image = { ...asset.image, alt: "", caption: "" };
      }
      images.push({ ...image, alt: selection.alt?.trim() || image.alt || "", caption: selection.caption });
    }
    return { images, claimed };
  } catch (error) {
    await releaseClaims(claimed, ownerId);
    throw error;
  }
}

export async function releaseClaims(ids: string[], ownerId: ObjectId) {
  if (!ids.length) return;
  const db = await getDatabase();
  await db.collection<AssetDocument>("project_assets").updateMany(
    { _id: { $in: ids }, state: "reserved", ownerId },
    { $set: { state: "staged", updatedAt: new Date() }, $unset: { ownerId: "" } },
  );
}

export async function attachClaims(ids: string[], ownerId: ObjectId) {
  if (!ids.length) return;
  const db = await getDatabase();
  await db.collection<AssetDocument>("project_assets").updateMany(
    { _id: { $in: ids }, state: "reserved", ownerId },
    { $set: { state: "attached", updatedAt: new Date() } },
  );
}

// Mark first, then check references. New saves cannot claim a deleting asset.
export async function cleanAsset(id: string): Promise<boolean> {
  const db = await getDatabase();
  const assets = db.collection<AssetDocument>("project_assets");
  const asset = await assets.findOneAndUpdate(
    { _id: id, state: { $in: ["attached", "deleting"] } },
    { $set: { state: "deleting", updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  if (!asset) return true;
  const referenced = await db.collection<ProjectDocument>("projects").findOne({
    $or: [{ "coverImage.assetId": id }, { "screenshots.assetId": id }],
  }, { projection: { _id: 1 } });
  if (referenced) {
    await assets.updateOne({ _id: id, state: "deleting" }, { $set: { state: "attached", updatedAt: new Date() } });
    return false;
  }
  try {
    await destroyImage(asset.publicId);
    await assets.deleteOne({ _id: id, state: "deleting" });
    return true;
  } catch {
    // Keep the identifier for a later retry.
    return false;
  }
}

export async function cleanupOrphans() {
  const db = await getDatabase();
  const assets = db.collection<AssetDocument>("project_assets");
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  // Expired reservations cannot be claimed by new saves. A reference check protects completed saves.
  await assets.updateMany(
    { state: { $in: ["staged", "reserved"] }, updatedAt: { $lt: cutoff } },
    { $set: { state: "deleting", updatedAt: new Date() } },
  );
  const candidates = await assets.find({ state: { $in: ["attached", "deleting"] } }, { projection: { _id: 1 } }).toArray();
  let pending = 0;
  for (const asset of candidates) {
    if (!(await cleanAsset(asset._id))) {
      // Referenced assets are healthy and should not count as failed cleanup.
      const current = await assets.findOne({ _id: asset._id });
      if (current?.state === "deleting") pending++;
    }
  }
  return { pending };
}

