import { MongoClient } from "mongodb";

// placeholder uri only so the build doesn't crash when env is missing,
// the driver doesn't connect until a real query runs
const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";

// reuse the client in dev so hot reload doesn't open new connections
const globalForMongo = globalThis as unknown as { mongoClient?: MongoClient };

export const mongoClient = globalForMongo.mongoClient ?? new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
if (process.env.NODE_ENV !== "production") globalForMongo.mongoClient = mongoClient;

// atlas sometimes drops the first connection on a cold start, the driver then closes the
// topology and every auth call fails with "Topology is closed" until the instance dies.
// so when that happens we just open it again after a sec
let reopening = false;
mongoClient.on("topologyClosed", () => {
  if (reopening) return;
  reopening = true;
  setTimeout(() => {
    mongoClient
      .connect()
      .catch((err) => console.error("mongo reconnect failed", err))
      .finally(() => {
        reopening = false;
      });
  }, 1000);
});

export const db = mongoClient.db(process.env.DB_NAME || "pizzahub");
