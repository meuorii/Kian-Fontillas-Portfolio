import "server-only";
import { MongoClient, type Db } from "mongodb";
import { ConfigurationError } from "./configuration-error";

const globalMongo = globalThis as typeof globalThis & { portfolioMongo?: Promise<MongoClient> };

export function databaseName() {
  return process.env.MONGODB_DB_NAME?.trim() || "kian_portfolio";
}

export async function getDatabase(): Promise<Db> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new ConfigurationError("Set MONGODB_URI in the server environment.");
  if (!globalMongo.portfolioMongo) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
    const connection: Promise<MongoClient> = client.connect().catch(async () => {
      if (globalMongo.portfolioMongo === connection) delete globalMongo.portfolioMongo;
      await client.close().catch(() => {});
      console.error("MongoDB connection failed.");
      throw new Error("MongoDB connection unavailable.");
    });
    globalMongo.portfolioMongo = connection;
  }
  return (await globalMongo.portfolioMongo).db(databaseName());
}

