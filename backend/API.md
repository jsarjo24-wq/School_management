# School Management API

Base URL: `http://localhost:5001/api`

Send JSON, and on every request except register, login and health send the token:

```
Authorization: Bearer <token>
```

## Running it

Run these inside `backend/`, after `npm install`.

**Quick try, no MongoDB needed.** Data is temporary, and the terminal prints an admin login. The first run downloads MongoDB, so it takes a little longer.

```bash
npm run dev:memory
```

**With a real MongoDB:**

1. `cp .env.example .env`, then fill in `MONGO_URI`, `JWT_SECRET` and `ADMIN_PASSWORD`
2. `npm run seed:admin` creates the first admin
3. `npm run dev` restarts on changes; `npm start` does not

`npm test` runs the tests against a temporary MongoDB. It never touches your data.

The API accepts browser requests from `http://localhost:5173`. To change that, set `CLIENT_URL` in `.env`.

## Endpoints

| Method | Path | Who | Body | Success |
| --- | --- | --- | --- | --- |
| POST | `/auth/register` | anyone | `name, email, password` | 201 login response |
| POST | `/auth/login` | anyone | `email, password` | 200 login response |
| GET | `/auth/me` | logged in | | 200 user |
| GET | `/users` | admin | | 200 list of users |
| GET | `/users/:id` | admin | | 200 user |
| POST | `/users` | admin | `name, email, password, role?` | 201 user |
| PUT | `/users/:id` | admin | any user fields | 200 user |
| DELETE | `/users/:id` | admin | | 200 message |
| GET | `/classes` | logged in | | 200 list of classes |
| GET | `/classes/:id` | logged in | | 200 class |
| POST | `/classes` | admin | `name, gradeLevel, academicYear, teacher?` | 201 class |
| PUT | `/classes/:id` | admin | any class fields | 200 class |
| DELETE | `/classes/:id` | admin | | 200 message |
| GET | `/students` | logged in | | 200 list of students |
| GET | `/students/:id` | logged in | | 200 student |
| POST | `/students` | admin | see [Student](#student) | 201 student |
| PUT | `/students/:id` | admin | any student fields | 200 student |
| DELETE | `/students/:id` | admin | | 200 message |
| GET | `/health` | anyone | | 200 `{ "status": "ok" }` |

`?` means optional. PUT only changes the fields you send. "Logged in" means admin or teacher.

## Login response

Login and register return the same thing:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "6b2ba46d926bd82d8efda37f",
    "name": "School Admin",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

`role` is `"admin"` or `"teacher"`. The token lasts 1 day by default. Register always creates a teacher; sending `role: "admin"` gives 403. The first admin comes from `npm run seed:admin`, and admins can create more with `POST /users`.

## Lists

`GET /users`, `/classes` and `/students` return one page at a time:

```json
{ "data": [], "page": 1, "limit": 10, "total": 0, "totalPages": 0 }
```

| Query | Works on | Meaning |
| --- | --- | --- |
| `page`, `limit` | all | defaults are 1 and 10; `limit` is at most 100 |
| `search` | all | users: name, email. Classes: name, academic year. Students: names, admission number |
| `role` | `/users` | `admin` or `teacher` |
| `classRoom` | `/students` | a class id: only students in that class |

Example: `/students?search=awa&page=2`

## Data

### User

```json
{
  "_id": "6b2ba471d57e73c4f6670bd8",
  "name": "Musa Bah",
  "email": "musa@example.com",
  "role": "teacher",
  "createdAt": "2026-12-23T10:37:37.574Z",
  "updatedAt": "2026-12-23T10:37:37.574Z"
}
```

`name` has at least 2 characters, `password` at least 6. `email` is unique and saved in lowercase. The password is never returned.

### Class

```json
{
  "_id": "6b2ba471d57e73c4f6670bd9",
  "name": "Grade 7A",
  "gradeLevel": 7,
  "academicYear": "2026/2027",
  "teacher": { "_id": "6b2ba471d57e73c4f6670bd8", "name": "Musa Bah", "email": "musa@example.com" },
  "createdAt": "2026-12-23T10:37:37.603Z",
  "updatedAt": "2026-12-23T10:37:37.603Z",
  "__v": 0
}
```

`name` is unique. `gradeLevel` is a number from 1 to 12.

**Send** `teacher` as a user id (it must be a teacher); you **get back** an object. Send `""` or `null` to clear it. With no teacher, the field is missing from the response.

### Student

```json
{
  "_id": "6b2ba471d57e73c4f6670bda",
  "firstName": "Awa",
  "lastName": "Ceesay",
  "admissionNo": "ADM-001",
  "gender": "female",
  "dateOfBirth": "2013-04-09T00:00:00.000Z",
  "guardianName": "Fatou Ceesay",
  "guardianPhone": "555 0100",
  "address": "Banjul",
  "classRoom": { "_id": "6b2ba471d57e73c4f6670bd9", "name": "Grade 7A", "gradeLevel": 7, "academicYear": "2026/2027" },
  "createdAt": "2026-12-23T10:37:37.668Z",
  "updatedAt": "2026-12-23T10:37:37.668Z",
  "__v": 0
}
```

Required: `firstName`, `lastName`, `admissionNo` (unique), `gender` (`male`, `female` or `other`) and `dateOfBirth`. The rest are optional.

Send `dateOfBirth` as `"2013-04-09"`. To put it back in a date input, use `dateOfBirth.slice(0, 10)`.

**Send** `classRoom` as a class id; you **get back** an object. Send `""` or `null` to clear it.

## Errors

Every error has a `message`. Errors about specific fields also have `errors`:

```json
{
  "message": "This admissionNo is already in use",
  "errors": { "admissionNo": "This admissionNo is already in use" }
}
```

| Status | Meaning |
| --- | --- |
| 400 | A field is missing or invalid, or the id is malformed |
| 401 | Wrong email or password; or the token is missing, invalid or expired |
| 403 | Logged in, but not allowed. Also: registering as admin, or an admin deleting or demoting themselves |
| 404 | Not found |
| 409 | Duplicate email, class name or admission number. Also: deleting a class that has students, or deleting or changing the role of a teacher who has classes |
| 500 | A bug or database problem on the server |

A successful delete returns `{ "message": "Student deleted" }` (or `Class`, `User`).
