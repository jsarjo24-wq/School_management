// Sends real HTTP requests to the API, backed by a temporary MongoDB.  Run: npm test
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import mongoose from "mongoose";

process.env.JWT_SECRET = "secret-for-tests-only";
process.env.JWT_EXPIRES_IN = "1h";
process.env.CLIENT_URL = "http://localhost:5173";

const { createApp } = await import("../src/app.js");
const { connectDB } = await import("../src/config/db.js");
const { createAdmin } = await import("../src/utils/createAdmin.js");
const { default: User } = await import("../src/models/User.js");

const missingId = "64b000000000000000000000";
let mongo, server, base, admin, teacher;

async function call(method, path, { token, body, raw, headers = {} } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(body !== undefined || raw ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: raw ?? (body === undefined ? undefined : JSON.stringify(body)),
  });
  const text = await res.text();
  assert.ok(!text.includes("$2b$"), "a password hash must never be returned");
  return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
}
const as = (token) => ({
  get: (path) => call("GET", path, { token }),
  post: (path, body) => call("POST", path, { token, body }),
  put: (path, body) => call("PUT", path, { token, body }),
  delete: (path) => call("DELETE", path, { token }),
});
const login = (email, password) => call("POST", "/auth/login", { body: { email, password } });

const newClass = (extra) => ({ name: "Grade 7A", gradeLevel: 7, academicYear: "2026/2027", ...extra });
const newStudent = (extra) => ({
  firstName: "Awa",
  lastName: "Ceesay",
  admissionNo: "ADM-001",
  gender: "female",
  dateOfBirth: "2013-04-09",
  ...extra,
});

before(async () => {
  mongo = await MongoMemoryServer.create();
  await connectDB(mongo.getUri("school_test"));
  server = createApp().listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;

  await createAdmin({ name: "Test Admin", email: "Admin@School.test", password: "admin-pass" });
  admin = as((await login("admin@school.test", "admin-pass")).body.token);
  const registered = await call("POST", "/auth/register", {
    body: { name: "Test Teacher", email: "teacher@school.test", password: "teacher-pass" },
  });
  teacher = as(registered.body.token);
});

after(async () => {
  server?.closeAllConnections();
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

test("login returns a token and the user", async () => {
  const res = await login("admin@school.test", "admin-pass");
  assert.equal(res.status, 200);
  assert.deepEqual(Object.keys(res.body), ["token", "user"]);
  const { _id } = await User.findOne({ email: "admin@school.test" });
  assert.deepEqual(res.body.user, {
    _id: String(_id),
    name: "Test Admin",
    email: "admin@school.test",
    role: "admin",
  });
  assert.equal((await login(" ADMIN@school.test ", "admin-pass")).status, 200);
});

test("login failures", async () => {
  const wrong = await login("admin@school.test", "nope-nope");
  const unknown = await login("nobody@school.test", "nope-nope");
  assert.equal(wrong.status, 401);
  assert.equal(unknown.status, 401);
  assert.deepEqual(wrong.body, unknown.body);
  assert.equal((await call("POST", "/auth/login", { body: {} })).status, 400);
  assert.equal((await call("POST", "/auth/login")).status, 400);
  assert.equal((await login({ $ne: null }, { $ne: null })).status, 400);
  assert.equal((await call("POST", "/auth/login", { raw: "{oops" })).status, 400);
});

test("register creates teachers only", async () => {
  const body = { name: "New Person", email: "new@school.test", password: "secret1" };
  assert.equal((await call("POST", "/auth/register", { body: { ...body, role: "admin" } })).status, 403);
  assert.equal(await User.countDocuments({ email: body.email }), 0);

  const res = await call("POST", "/auth/register", { body });
  assert.equal(res.status, 201);
  assert.deepEqual(Object.keys(res.body), ["token", "user"]);
  assert.deepEqual(Object.keys(res.body.user), ["_id", "name", "email", "role"]);
  assert.equal(res.body.user.role, "teacher");

  const duplicate = await call("POST", "/auth/register", { body: { ...body, email: "NEW@school.test" } });
  assert.equal(duplicate.status, 409);
  const short = await call("POST", "/auth/register", { body: { ...body, email: "s@school.test", password: "12345" } });
  assert.equal(short.status, 400);
  assert.ok(short.body.errors.password);
  const long = await call("POST", "/auth/register", { body: { ...body, email: "l@school.test", password: "x".repeat(73) } });
  assert.equal(long.status, 400);
  const empty = await call("POST", "/auth/register", { body: {} });
  assert.deepEqual(Object.keys(empty.body.errors).sort(), ["email", "name", "password"]);
});

test("passwords are stored hashed, once", async () => {
  const user = await User.findOne({ email: "teacher@school.test" }).select("+password");
  assert.match(user.password, /^\$2[aby]\$10\$/);
  assert.equal((await login("teacher@school.test", "teacher-pass")).status, 200);
});

test("missing, bad, forged and expired tokens are refused", async () => {
  const id = String((await User.findOne({ role: "admin" }))._id);
  const secret = process.env.JWT_SECRET;
  const badTokens = {
    garbage: "not-a-token",
    forged: jwt.sign({ sub: id }, "another-secret"),
    expired: jwt.sign({ sub: id }, secret, { expiresIn: -10 }),
    unsigned: jwt.sign({ sub: id }, null, { algorithm: "none" }),
    "deleted user": jwt.sign({ sub: missingId }, secret),
  };
  for (const path of ["/auth/me", "/users", "/classes", "/students"]) {
    assert.equal((await call("GET", path)).status, 401, `${path} without a token`);
    for (const [name, token] of Object.entries(badTokens)) {
      assert.equal((await call("GET", path, { token })).status, 401, `${path} with ${name} token`);
    }
  }
});

test("GET /auth/me returns the logged-in user", async () => {
  const res = await teacher.get("/auth/me");
  assert.equal(res.status, 200);
  assert.equal(res.body.email, "teacher@school.test");
  assert.ok(!("password" in res.body));
});

test("teachers can read classes and students but not change them", async () => {
  for (const path of ["/classes", "/students"]) {
    assert.equal((await teacher.get(path)).status, 200);
    assert.equal((await teacher.post(path, {})).status, 403);
    assert.equal((await teacher.put(`${path}/${missingId}`, {})).status, 403);
    assert.equal((await teacher.delete(`${path}/${missingId}`)).status, 403);
  }
  assert.equal((await teacher.get("/users")).status, 403);
  assert.equal((await teacher.post("/users", {})).status, 403);
});

test("bad ids give 400 and unknown ids give 404", async () => {
  for (const path of ["/users", "/classes", "/students"]) {
    for (const [id, status] of [["abc", 400], [missingId, 404]]) {
      assert.equal((await admin.get(`${path}/${id}`)).status, status);
      assert.equal((await admin.put(`${path}/${id}`, {})).status, status);
      assert.equal((await admin.delete(`${path}/${id}`)).status, status);
    }
  }
});

test("users: full CRUD for admins", async () => {
  const body = { name: "Crud User", email: "crud@school.test", password: "secret1", role: "admin" };
  const created = await admin.post("/users", body);
  assert.equal(created.status, 201);
  assert.equal(created.body.role, "admin");
  assert.ok(!("password" in created.body));
  const path = `/users/${created.body._id}`;

  assert.equal((await admin.post("/users", body)).status, 409);
  assert.equal((await admin.post("/users", { ...body, email: "x@school.test", role: "boss" })).status, 400);
  assert.equal((await admin.get(path)).body.email, body.email);

  // Changing the name must leave the password working
  assert.equal((await admin.put(path, { name: "Renamed" })).body.name, "Renamed");
  assert.equal((await login(body.email, "secret1")).status, 200);
  assert.equal((await admin.put(path, { password: "secret2" })).status, 200);
  assert.equal((await login(body.email, "secret1")).status, 401);
  assert.equal((await login(body.email, "secret2")).status, 200);
  assert.equal((await admin.put(path, { password: "123" })).status, 400);
  assert.equal((await admin.put(path, { email: "admin@school.test" })).status, 409);

  // Role changes and deletion apply at once, even to a token already handed out
  const crud = as((await login(body.email, "secret2")).body.token);
  assert.equal((await crud.get("/users")).status, 200);
  await admin.put(path, { role: "teacher" });
  assert.equal((await crud.get("/users")).status, 403);
  assert.equal((await admin.delete(path)).status, 200);
  assert.equal((await crud.get("/auth/me")).status, 401);
  assert.equal((await admin.get(path)).status, 404);

  const teachers = await admin.get("/users?role=teacher");
  assert.ok(teachers.body.data.length > 0);
  assert.ok(teachers.body.data.every((user) => user.role === "teacher"));
});

test("admins can't delete or demote themselves", async () => {
  const { _id } = (await admin.get("/auth/me")).body;
  assert.equal((await admin.delete(`/users/${_id}`)).status, 403);
  assert.equal((await admin.put(`/users/${_id}`, { role: "teacher" })).status, 403);
  assert.equal((await admin.put(`/users/${_id}`, { name: "Test Admin" })).status, 200);
});

test("classes: full CRUD", async () => {
  const teacherId = (await teacher.get("/auth/me")).body._id;
  const adminId = (await admin.get("/auth/me")).body._id;

  const created = await admin.post("/classes", newClass({ teacher: teacherId }));
  assert.equal(created.status, 201);
  assert.deepEqual(created.body.teacher, { _id: teacherId, name: "Test Teacher", email: "teacher@school.test" });
  const path = `/classes/${created.body._id}`;

  assert.equal((await admin.post("/classes", newClass())).status, 409);
  const invalid = await admin.post("/classes", { gradeLevel: 13 });
  assert.equal(invalid.status, 400);
  assert.deepEqual(Object.keys(invalid.body.errors).sort(), ["academicYear", "gradeLevel", "name"]);
  const text = await admin.post("/classes", newClass({ name: "B", gradeLevel: "seven" }));
  assert.equal(text.body.errors.gradeLevel, "gradeLevel must be a valid number");
  for (const id of ["abc", missingId, adminId]) {
    assert.equal((await admin.post("/classes", newClass({ name: "B", teacher: id }))).status, 400);
  }

  assert.equal((await teacher.get(path)).body.name, "Grade 7A");
  const updated = await admin.put(path, { gradeLevel: 8 });
  assert.equal(updated.body.gradeLevel, 8);
  assert.equal(updated.body.name, "Grade 7A");
  assert.equal(updated.body.teacher._id, teacherId);
  assert.equal((await admin.put(path, { name: "" })).status, 400);

  // A teacher who still has a class can't be deleted or turned into an admin
  assert.equal((await admin.delete(`/users/${teacherId}`)).status, 409);
  assert.equal((await admin.put(`/users/${teacherId}`, { role: "admin" })).status, 409);
  assert.equal((await admin.put(path, { teacher: "" })).body.teacher, undefined);

  const student = await admin.post("/students", newStudent({ admissionNo: "C-1", classRoom: created.body._id }));
  assert.equal((await admin.delete(path)).status, 409);
  await admin.delete(`/students/${student.body._id}`);
  assert.equal((await admin.delete(path)).status, 200);
  assert.equal((await admin.get(path)).status, 404);
});

test("students: full CRUD", async () => {
  const room = (await admin.post("/classes", newClass({ name: "Grade 3B", gradeLevel: 3 }))).body;
  const created = await admin.post("/students", newStudent({ classRoom: room._id, guardianName: "Fatou" }));
  assert.equal(created.status, 201);
  assert.equal(created.body.classRoom.name, "Grade 3B");
  const path = `/students/${created.body._id}`;

  const duplicate = await admin.post("/students", newStudent());
  assert.equal(duplicate.status, 409);
  assert.ok(duplicate.body.errors.admissionNo);
  const empty = await admin.post("/students", {});
  assert.deepEqual(Object.keys(empty.body.errors).sort(), [
    "admissionNo", "dateOfBirth", "firstName", "gender", "lastName",
  ]);
  for (const bad of [{ gender: "x" }, { dateOfBirth: "soon" }, { classRoom: "abc" }, { classRoom: missingId }]) {
    const res = await admin.post("/students", newStudent({ admissionNo: "BAD", ...bad }));
    assert.equal(res.status, 400);
    assert.deepEqual(Object.keys(res.body.errors), Object.keys(bad));
  }

  assert.equal((await teacher.get(path)).body.guardianName, "Fatou");
  const updated = await admin.put(path, { address: "Banjul" });
  assert.equal(updated.body.address, "Banjul");
  assert.equal(updated.body.firstName, "Awa");
  assert.equal((await admin.put(path, { classRoom: null })).body.classRoom, undefined);
  assert.equal((await admin.delete(path)).status, 200);
  assert.equal((await admin.get(path)).status, 404);
  assert.equal((await admin.delete(path)).status, 404);
});

test("lists have pages, search and a class filter", async () => {
  const room = (await admin.post("/classes", newClass({ name: "Grade 5C", gradeLevel: 5 }))).body;
  for (let i = 1; i <= 12; i++) {
    const res = await admin.post("/students", newStudent({
      firstName: i === 1 ? "Lamin" : "Isha",
      lastName: "Jallow",
      admissionNo: `LIST-${i}`,
      classRoom: i <= 3 ? room._id : undefined,
    }));
    assert.equal(res.status, 201);
  }
  const first = (await teacher.get("/students?search=jallow")).body;
  assert.deepEqual([first.data.length, first.page, first.limit, first.total, first.totalPages], [10, 1, 10, 12, 2]);
  const second = (await teacher.get("/students?search=jallow&page=2")).body;
  assert.equal(second.data.length, 2);
  assert.equal(new Set([...first.data, ...second.data].map((s) => s._id)).size, 12);
  assert.equal((await teacher.get("/students?search=lamin%20jallow")).body.total, 1);
  assert.equal((await teacher.get("/students?search=(")).body.total, 0);
  assert.equal((await teacher.get(`/students?classRoom=${room._id}`)).body.total, 3);
  assert.equal((await teacher.get("/students?classRoom=abc")).status, 400);
  assert.equal((await teacher.get("/classes?search=5c")).body.total, 1);
});

test("CORS allows the frontend only, and unknown endpoints give JSON 404", async () => {
  const preflight = (origin) =>
    fetch(`${base}/students`, {
      method: "OPTIONS",
      headers: {
        Origin: origin,
        "Access-Control-Request-Method": "PUT",
        "Access-Control-Request-Headers": "authorization,content-type",
      },
    });
  const ok = await preflight("http://localhost:5173");
  assert.equal(ok.status, 204);
  assert.equal(ok.headers.get("access-control-allow-origin"), "http://localhost:5173");
  assert.match(ok.headers.get("access-control-allow-methods"), /PUT.*DELETE/);
  const other = await preflight("http://evil.test");
  assert.equal(other.headers.get("access-control-allow-origin"), null);

  const missing = await call("GET", "/nothing");
  assert.equal(missing.status, 404);
  assert.ok(missing.body.message);
});
