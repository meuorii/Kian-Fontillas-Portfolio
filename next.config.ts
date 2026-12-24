import type { NextConfig } from "next";
import path from "node:path";

const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
const nextConfig: NextConfig = {
  turbopack: { root: path.resolve(process.cwd()) },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "skillicons.dev", pathname: "/icons" },
      ...(cloudName && /^[a-zA-Z0-9_-]+$/.test(cloudName)
        ? [{ protocol: "https" as const, hostname: "res.cloudinary.com", pathname: "/" + cloudName + "/image/upload/**" }]
        : []),
    ],
  },
};

export default nextConfig;

