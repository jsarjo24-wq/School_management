import User from "../models/User.js";
import { normalizeEmail, saveUser } from "./users.js";

// Creates the admin described by ADMIN_* unless that email is already taken.
export async function createAdmin({ name, email, password }) {
  const existing = await User.findOne({ email: normalizeEmail(email) });
  if (existing) return { user: existing, created: false };
  const user = await saveUser(
    new User({ name, email: normalizeEmail(email), password, role: "admin" })
  );
  return { user, created: true };
}
