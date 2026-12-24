import nextEnv from "@next/env";
import { MongoClient } from "mongodb";

const { loadEnvConfig } = nextEnv;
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
let stage = "MongoDB connection";
try {
  await client.connect();
  const projects = client.db(process.env.MONGODB_DB_NAME?.trim() || "kian_portfolio").collection("projects");
  stage = "project slug index creation";
  await projects.createIndex({ slug: 1 }, { unique: true, name: "unique_project_slug" });
  stage = "creation-request index creation";
  await projects.createIndex({ creationKey: 1 }, { unique: true, partialFilterExpression: { creationKey: { $type: "string" } }, name: "unique_creation_key" });
  stage = "project ordering index creation";
  await projects.createIndex({ status: 1, displayOrder: 1, createdAt: 1, _id: 1 }, { name: "published_order" });
  stage = "updated-date index creation";
  await projects.createIndex({ updatedAt: -1 }, { name: "updated_date" });
  console.log("Project indexes initialized.");
} catch (error) {
  const failure = error && typeof error === "object" ? error : {};
  if (failure.name === "MongoServerSelectionError" || failure.name === "MongoNetworkError") {
    console.error("MongoDB connection failed. Check Atlas network access and server availability.");
  } else if (failure.code === 18 || failure.codeName === "AuthenticationFailed") {
    console.error("MongoDB authentication failed. Check the database credentials.");
  } else if (failure.code === 13 || failure.codeName === "Unauthorized") {
    console.error(`MongoDB permissions denied during ${stage}.`);
  } else if (failure.code === 11000) {
    console.error(`Duplicate project slug or creation request key during ${stage}. Resolve existing duplicates before retrying.`);
  } else if (stage === "MongoDB connection") {
    const errorType = typeof failure.name === "string" ? ` (${failure.name})` : "";
    console.error(`MongoDB connection failed${errorType}. Check URI configuration and Atlas network access.`);
  } else {
    const errorType = typeof failure.name === "string" ? ` (${failure.name})` : "";
    console.error(`Index initialization failed during ${stage}${errorType}. Check database permissions and existing index definitions.`);
  }
  process.exitCode = 1;
} finally {
  await client.close();
}

