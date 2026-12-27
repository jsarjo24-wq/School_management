// Entry point on Vercel. Everywhere else, src/server.js starts the API.
// Vercel starts copies of this file on demand, so the database connection is
// opened by the first request and then reused.
import "express"; // Vercel looks for this import to recognise an Express app
import { createApp } from "./src/app.js";
import { connectDB } from "./src/config/db.js";
import { requireEnv } from "./src/config/env.js";

let connection;
async function connectOnce() {
  requireEnv("MONGO_URI", "JWT_SECRET");
  connection ??= connectDB(process.env.MONGO_URI).catch((error) => {
    connection = undefined; // let the next request try again
    throw error;
  });
  return connection;
}

export default createApp({ beforeRequest: connectOnce });
