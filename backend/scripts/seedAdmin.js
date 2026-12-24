// Creates the first admin from the ADMIN_* values in .env.  Run: npm run seed:admin
import mongoose from "mongoose";
import { requireEnv } from "../src/config/env.js";
import { connectDB } from "../src/config/db.js";
import { createAdmin } from "../src/utils/createAdmin.js";

try {
  requireEnv("MONGO_URI", "ADMIN_NAME", "ADMIN_EMAIL", "ADMIN_PASSWORD");
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, MONGO_URI } = process.env;
  await connectDB(MONGO_URI);
  const { user, created } = await createAdmin({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  });
  if (created) {
    console.log(`Admin created: ${user.email}`);
  } else {
    console.log(`Nothing changed: ${user.email} already exists with the role "${user.role}"`);
  }
} catch (error) {
  console.error(`Could not create the admin: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
