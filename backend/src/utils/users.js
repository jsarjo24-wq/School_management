import bcrypt from "bcryptjs";
import { HttpError } from "./httpError.js";

// The only user fields that ever leave the API. The password hash is not one.
export function publicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

// Stored in one form, so Ada@x.com and ada@x.com are the same account.
export function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : email;
}

// The User model does not hash passwords, so it happens here, and only here.
// Validation runs first, on the real password: a hash is always long enough to
// pass the model's 6-character minimum.
export async function saveUser(user) {
  await user.validate();
  if (user.isModified("password")) {
    if (Buffer.byteLength(user.password) > 72) {
      // bcrypt ignores everything after 72 bytes
      const message = "Password is too long (72 bytes maximum)";
      throw new HttpError(400, message, { password: message });
    }
    user.password = await bcrypt.hash(user.password, 10);
  }
  return user.save();
}
