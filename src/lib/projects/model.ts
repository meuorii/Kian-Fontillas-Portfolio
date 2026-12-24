import "server-only";
import type { ObjectId } from "mongodb";
import type { ProjectCategory, ProjectStatus } from "@/types/project";

export interface StoredImage {
  assetId: string;
  publicId: string;
  secureUrl: string;
  width: number;
  height: number;
  format: string;
  alt?: string;
  caption: string;
}

export interface ProjectDocument {
  _id: ObjectId;
  creationKey?: string;
  creationHash?: string;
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
  coverImage: StoredImage | null;
  screenshots: StoredImage[];
  revision: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AssetDocument {
  _id: string;
  publicId: string;
  state: "staged" | "reserved" | "attached" | "deleting";
  ownerId?: ObjectId;
  image?: Omit<StoredImage, "alt" | "caption">;
  createdAt: Date;
  updatedAt: Date;
}

