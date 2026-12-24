import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { HttpError } from "../utils/httpError.js";

export function createToken(user) {
  return jwt.sign({ sub: String(user._id) }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
}

// "Logged in": needs the header  Authorization: Bearer <token>
export async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  if (scheme.toLowerCase() !== "bearer" || !token) {
    throw new HttpError(401, "Not logged in: token missing");
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    throw new HttpError(401, "Token is invalid or has expired, please log in again");
  }

  // Load the user every time, so a deleted user or a changed role counts at once.
  const user = await User.findById(payload.sub);
  if (!user) throw new HttpError(401, "This account no longer exists");

  req.user = user;
  next();
}

// Use after requireAuth, e.g. requireRole("admin")
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new HttpError(403, `Only ${roles.join(" or ")} can do this`);
    }
    next();
  };
}
