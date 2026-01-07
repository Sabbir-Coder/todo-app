import { MongoClient } from "mongodb";

if (!process.env.MONGODB_URI) {
  throw new Error("Missing MONGODB_URI in environment variables");
}

const uri = process.env.MONGODB_URI;
const options = {};

type MongoGlobal = {
  _mongoClientPromise?: Promise<MongoClient>;
};

const globalWithMongo = global as typeof globalThis & MongoGlobal;

let client: MongoClient;

if (!globalWithMongo._mongoClientPromise) {
  client = new MongoClient(uri!, options);
  globalWithMongo._mongoClientPromise = client.connect();
}

const clientPromise: Promise<MongoClient> = globalWithMongo._mongoClientPromise;

export default clientPromise;
