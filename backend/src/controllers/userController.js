import Class from "../models/Class.js";
import User from "../models/User.js";
import { HttpError } from "../utils/httpError.js";
import { paginate, pick, searchFilter } from "../utils/request.js";
import { normalizeEmail, publicUser, saveUser } from "../utils/users.js";

const fields = ["name", "email", "password", "role"];

function readBody(req) {
  const data = pick(req.body, fields);
  if ("email" in data) data.email = normalizeEmail(data.email);
  return data;
}

async function findUser(id) {
  const user = await User.findById(id);
  if (!user) throw new HttpError(404, "User not found");
  return user;
}

async function refuseIfTeaching(user, action) {
  const count = await Class.countDocuments({ teacher: user._id });
  if (count > 0) {
    throw new HttpError(409, `Can't ${action}: they still teach ${count} class(es). Reassign those first.`);
  }
}

export async function listUsers(req, res) {
  const filter = searchFilter(req.query.search, ["name", "email"]);
  if (req.query.role) filter.role = String(req.query.role);
  const result = await paginate(User, filter, { query: req.query, sort: { name: 1, _id: 1 } });
  res.json({ ...result, data: result.data.map(publicUser) });
}

export async function getUser(req, res) {
  res.json(publicUser(await findUser(req.params.id)));
}

export async function createUser(req, res) {
  const user = await saveUser(new User(readBody(req)));
  res.status(201).json(publicUser(user));
}

// An admin can't remove their own admin role or account, so one always remains.
export async function updateUser(req, res) {
  const user = await findUser(req.params.id);
  const data = readBody(req);
  if ("role" in data && data.role !== user.role) {
    if (user._id.equals(req.user._id)) throw new HttpError(403, "You can't change your own role");
    if (user.role === "teacher") await refuseIfTeaching(user, "change this teacher's role");
  }
  user.set(data);
  await saveUser(user);
  res.json(publicUser(user));
}

export async function deleteUser(req, res) {
  const user = await findUser(req.params.id);
  if (user._id.equals(req.user._id)) throw new HttpError(403, "You can't delete your own account");
  await refuseIfTeaching(user, "delete this user");
  await user.deleteOne();
  res.json({ message: "User deleted" });
}
