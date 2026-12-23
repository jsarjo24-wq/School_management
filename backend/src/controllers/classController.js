import Class from "../models/Class.js";
import User from "../models/User.js";
import Student from "../config/studentModel.js";
import { HttpError } from "../utils/httpError.js";
import { emptyToUndefined, paginate, pick, searchFilter } from "../utils/request.js";

const fields = ["name", "gradeLevel", "academicYear", "teacher"];
const populate = { path: "teacher", select: "name email" };

function readBody(req) {
  const data = pick(req.body, fields);
  emptyToUndefined(data, "teacher");
  return data;
}

async function findClass(id) {
  const found = await Class.findById(id);
  if (!found) throw new HttpError(404, "Class not found");
  return found;
}

// The model checks that `teacher` is an id, but not that the teacher exists.
async function saveClass(doc) {
  await doc.validate();
  if (doc.teacher && doc.isModified("teacher")) {
    if (!(await User.exists({ _id: doc.teacher, role: "teacher" }))) {
      const message = "No teacher with this id";
      throw new HttpError(400, message, { teacher: message });
    }
  }
  await doc.save();
  return doc.populate(populate);
}

export async function listClasses(req, res) {
  const filter = searchFilter(req.query.search, ["name", "academicYear"]);
  res.json(
    await paginate(Class, filter, {
      query: req.query,
      sort: { gradeLevel: 1, name: 1 },
      populate,
    })
  );
}

export async function getClass(req, res) {
  const found = await findClass(req.params.id);
  res.json(await found.populate(populate));
}

export async function createClass(req, res) {
  res.status(201).json(await saveClass(new Class(readBody(req))));
}

export async function updateClass(req, res) {
  const found = await findClass(req.params.id);
  found.set(readBody(req));
  res.json(await saveClass(found));
}

export async function deleteClass(req, res) {
  const found = await findClass(req.params.id);
  const count = await Student.countDocuments({ classRoom: found._id });
  if (count > 0) {
    throw new HttpError(409, `Can't delete this class: ${count} student(s) are still in it. Move them first.`);
  }
  await found.deleteOne();
  res.json({ message: "Class deleted" });
}
