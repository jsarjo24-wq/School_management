import { requireEnv } from "./config/env.js";
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";

try {
  requireEnv("MONGO_URI", "JWT_SECRET");
  const app = createApp();
  await connectDB(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  const port = process.env.PORT || 5001;
  app.listen(port, (error) => {
    if (error) {
      console.error(`Could not start the server: ${error.message}`);
      process.exit(1);
    }
    console.log(`API running at http://localhost:${port}/api`);
  });
} catch (error) {
  console.error(`Could not start the server: ${error.message}`);
  process.exit(1);
}
