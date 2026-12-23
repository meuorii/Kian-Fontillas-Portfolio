import "server-only";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { ConfigurationError } from "./configuration-error";

function configure() {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const api_key = process.env.CLOUDINARY_API_KEY?.trim();
  const api_secret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloud_name || !api_key || !api_secret) throw new ConfigurationError("Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET on the server.");
  cloudinary.config({ cloud_name, api_key, api_secret, secure: true });
}

export function requireCloudinaryConfig() { configure(); }

export const maxImageBytes = 5 * 1024 * 1024;

export function imageFormat(bytes: Buffer): "jpg" | "png" | "webp" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return "png";
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

export async function uploadImage(bytes: Buffer, publicId: string): Promise<UploadApiResponse> {
  configure();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      public_id: publicId, resource_type: "image", overwrite: false,
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
    }, (error, result) => {
      if (error || !result) reject(new Error("Image upload failed."));
      else resolve(result);
    });
    stream.end(bytes);
  });
}

export async function destroyImage(publicId: string) {
  configure();
  const result = await cloudinary.uploader.destroy(publicId, { resource_type: "image", invalidate: true });
  if (result.result !== "ok" && result.result !== "not found") throw new Error("Image cleanup failed.");
}

