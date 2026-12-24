import mongoose from "mongoose";
import { HttpError } from "./httpError.js";

// Copies only the allowed fields, so a client can't set anything else.
export function pick(body, fields) {
  const result = {};
  for (const field of fields) {
    if (body?.[field] !== undefined) result[field] = body[field];
  }
  return result;
}

// An empty <select> sends "". Treat that (or null) as "no reference".
export function emptyToUndefined(data, field) {
  if (data[field] === "" || data[field] === null) data[field] = undefined;
}

// For router.param("id", checkId): answers 400 for an id that can't exist.
export function checkId(req, res, next, id) {
  if (!mongoose.isObjectIdOrHexString(id)) throw new HttpError(400, "Invalid id");
  next();
}

// Builds a search: every word must appear in at least one of the fields.
export function searchFilter(search, fields) {
  if (typeof search !== "string" || !search.trim()) return {};
  const words = search.trim().split(/\s+/);
  return {
    $and: words.map((word) => {
      const safe = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return { $or: fields.map((field) => ({ [field]: { $regex: safe, $options: "i" } })) };
    }),
  };
}

// Runs a list query one page at a time.
export async function paginate(model, filter, { query, sort, populate = [] }) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 10));
  const [data, total] = await Promise.all([
    model
      .find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate(populate),
    model.countDocuments(filter),
  ]);
  return { data, page, limit, total, totalPages: Math.ceil(total / limit) };
}
