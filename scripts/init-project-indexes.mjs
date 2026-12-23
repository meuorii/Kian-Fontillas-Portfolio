import { loadEnvConfig } from "@next/env";
import { MongoClient } from "mongodb";

loadEnvConfig(process.cwd(), true);
if ((process.env.NODE_ENV && process.env.NODE_ENV !== "development") || process.env.ENABLE_LOCAL_PROJECT_ADMIN !== "true") {
  console.error("Index initialization requires explicitly enabled local development admin.");
  process.exit(1);
}
const uri = process.env.MONGODB_URI?.trim();
if (!uri) {
  console.error("MONGODB_URI is required.");
  process.exit(1);
}
const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
try {
  await client.connect();
  const projects = client.db(process.env.MONGODB_DB_NAME?.trim() || "kian_portfolio").collection("projects");
  await projects.createIndex({ slug: 1 }, { unique: true, name: "unique_project_slug" });
  await projects.createIndex({ creationKey: 1 }, { unique: true, partialFilterExpression: { creationKey: { $type: "string" } }, name: "unique_creation_key" });
  await projects.createIndex({ status: 1, displayOrder: 1, createdAt: 1, _id: 1 }, { name: "published_order" });
  await projects.createIndex({ updatedAt: -1 }, { name: "updated_date" });
  console.log("Project indexes initialized.");
} catch {
  console.error("Index initialization failed. Check configuration, permissions and existing slugs.");
  process.exitCode = 1;
} finally {
  await client.close();
}

