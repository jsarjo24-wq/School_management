// Runs the API with a temporary MongoDB, for trying things out without
// installing MongoDB. All data disappears when it stops.  Run: npm run dev:memory
import "dotenv/config";
import { randomBytes } from "node:crypto";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import { createApp } from "../src/app.js";
import { connectDB } from "../src/config/db.js";
import { createAdmin } from "../src/utils/createAdmin.js";

// Test login for this throwaway database only
const admin = { name: "Demo Admin", email: "admin@example.com", password: "admin123" };

process.env.JWT_SECRET = randomBytes(48).toString("hex");
console.log("Starting a temporary MongoDB (the first run downloads it, which can take minutes)...");
const mongo = await MongoMemoryServer.create();
await connectDB(mongo.getUri("school_management"));
await createAdmin(admin);

const port = process.env.PORT || 5001;
// 127.0.0.1: the login above is public knowledge, so stay off the network
createApp().listen(port, "127.0.0.1", (error) => {
  if (error) {
    console.error(`Could not start the server: ${error.message}`);
    process.exit(1);
  }
  console.log(`API running at http://localhost:${port}/api (temporary data)`);
  console.log(`Admin login: ${admin.email} / ${admin.password}`);
});
