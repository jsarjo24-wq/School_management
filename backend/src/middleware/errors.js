import { HttpError } from "../utils/httpError.js";

export function notFound(req, res) {
  res.status(404).json({ message: `No such endpoint: ${req.method} ${req.path}` });
}

const typeNames = { ObjectId: "id", Number: "number", Date: "date", string: "text", String: "text" };

function fieldMessage(error) {
  if (error.name === "CastError") {
    return `${error.path} must be a valid ${typeNames[error.kind] ?? error.kind}`;
  }
  return error.message;
}

function toHttpError(err) {
  if (err instanceof HttpError) return err;

  // The data broke a rule in a Mongoose model
  if (err.name === "ValidationError") {
    const errors = {};
    for (const [field, error] of Object.entries(err.errors)) errors[field] = fieldMessage(error);
    return new HttpError(400, Object.values(errors).join(", "), errors);
  }
  if (err.name === "CastError") {
    const message = fieldMessage(err);
    return new HttpError(400, message, { [err.path]: message });
  }
  // MongoDB refused a duplicate value in a unique field
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern ?? {})[0] ?? "value";
    const message = `This ${field} is already in use`;
    return new HttpError(409, message, { [field]: message });
  }
  if (err.type === "entity.parse.failed") return new HttpError(400, "Request body is not valid JSON");
  // Other errors Express marks as safe to show, such as a body that is too large
  if (err.expose && err.status) return new HttpError(err.status, err.message);
  return null;
}

// Express recognises an error handler by its four arguments, so keep `next`.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const known = toHttpError(err);
  if (!known) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong on the server" });
  }
  const body = { message: known.message };
  if (known.errors) body.errors = known.errors;
  res.status(known.status).json(body);
}
