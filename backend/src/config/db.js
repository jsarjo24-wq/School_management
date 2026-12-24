import mongoose from "mongoose";

export async function connectDB(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  // Wait for the unique indexes, so duplicates are refused from the first request.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
}
