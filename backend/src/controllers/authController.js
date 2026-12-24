import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { createToken } from "../middleware/auth.js";
import { HttpError } from "../utils/httpError.js";
import { pick } from "../utils/request.js";
import { normalizeEmail, publicUser, saveUser } from "../utils/users.js";

// The frontend's AuthContext reads `token` and `user` from this.
function loginResponse(user) {
  return {
    token: createToken(user),
    user: { _id: user._id, name: user.name, email: user.email, role: user.role },
  };
}

// Public, so it only ever creates teachers.
export async function register(req, res) {
  const role = req.body?.role;
  if (role !== undefined && role !== "teacher") {
    throw new HttpError(403, "You can only register as a teacher. An admin can create other accounts.");
  }
  const data = pick(req.body, ["name", "email", "password"]);
  data.email = normalizeEmail(data.email);
  const user = await saveUser(new User({ ...data, role: "teacher" }));
  res.status(201).json(loginResponse(user));
}

// Compared against when the email is unknown, so both failures take as long.
const dummyHash = bcrypt.hashSync("no such user", 10);

export async function login(req, res) {
  const { email, password } = req.body ?? {};
  // Must be text: an object here could be read as a MongoDB query.
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    throw new HttpError(400, "Email and password are required");
  }
  const user = await User.findOne({ email: normalizeEmail(email) }).select("+password");
  const matches = await bcrypt.compare(password, user?.password ?? dummyHash);
  if (!user || !matches) throw new HttpError(401, "Wrong email or password");
  res.json(loginResponse(user));
}

export function me(req, res) {
  res.json(publicUser(req.user));
}
