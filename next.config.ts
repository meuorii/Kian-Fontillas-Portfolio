import type { NextConfig } from "next";
import path from "node:path";

const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
const nextConfig: NextConfig = {
  turbopack: { root: path.resolve(process.cwd()) },
  images: {
    remotePatterns: cloudName && /^[a-zA-Z0-9_-]+$/.test(cloudName)
      ? [{ protocol: "https", hostname: "res.cloudinary.com", pathname: "/" + cloudName + "/image/upload/**" }]
      : [],
  },
};

export default nextConfig;

