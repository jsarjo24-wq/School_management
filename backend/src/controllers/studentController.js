import mongoose from "mongoose";
import Class from "../models/Class.js";
import Student from "../config/studentModel.js";
import { HttpError } from "../utils/httpError.js";
import { emptyToUndefined, paginate, pick, searchFilter } from "../utils/request.js";

const fields = [
  "firstName",
  "lastName",
  "admissionNo",
  "gender",
  "dateOfBirth",
  "guardianName",
  "guardianPhone",
  "address",
  "classRoom",
];
const populate = { path: "classRoom", select: "name gradeLevel academicYear" };

function readBody(req) {
  const data = pick(req.body, fields);
  emptyToUndefined(data, "classRoom");
  return data;
}

async function findStudent(id) {
  const student = await Student.findById(id);
  if (!student) throw new HttpError(404, "Student not found");
  return student;
}

// The model checks that `classRoom` is an id, but not that the class exists.
async function saveStudent(student) {
  await student.validate();
  if (student.classRoom && student.isModified("classRoom")) {
    if (!(await Class.exists({ _id: student.classRoom }))) {
      const message = "No class with this id";
      throw new HttpError(400, message, { classRoom: message });
    }
  }
  await student.save();
  return student.populate(populate);
}

export async function listStudents(req, res) {
  const filter = searchFilter(req.query.search, ["firstName", "lastName", "admissionNo"]);
  const { classRoom } = req.query;
  if (classRoom) {
    if (!mongoose.isObjectIdOrHexString(classRoom)) throw new HttpError(400, "Invalid classRoom id");
    filter.classRoom = classRoom;
  }
  res.json(
    await paginate(Student, filter, {
      query: req.query,
      sort: { lastName: 1, firstName: 1, _id: 1 },
      populate,
    })
  );
}

export async function getStudent(req, res) {
  const student = await findStudent(req.params.id);
  res.json(await student.populate(populate));
}

export async function createStudent(req, res) {
  res.status(201).json(await saveStudent(new Student(readBody(req))));
}

export async function updateStudent(req, res) {
  const student = await findStudent(req.params.id);
  student.set(readBody(req));
  res.json(await saveStudent(student));
}

export async function deleteStudent(req, res) {
  const student = await findStudent(req.params.id);
  await student.deleteOne();
  res.json({ message: "Student deleted" });
}
