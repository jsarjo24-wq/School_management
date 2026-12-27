import cors from "cors";
import express from "express";
import { errorHandler, notFound } from "./middleware/errors.js";
import authRoutes from "./routes/authRoutes.js";
import classRoutes from "./routes/classRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import userRoutes from "./routes/userRoutes.js";

// beforeRequest runs ahead of every request; index.js uses it to connect to MongoDB.
export function createApp({ beforeRequest } = {}) {
  const app = express();
  const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim());

  app.use(cors({ origin: allowedOrigins }));
  app.use(express.json());
  if (beforeRequest) {
    app.use(async (req, res, next) => {
      await beforeRequest();
      next();
    });
  }

  app.get("/api/health", (req, res) => res.json({ status: "ok" }));
  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/classes", classRoutes);
  app.use("/api/students", studentRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
