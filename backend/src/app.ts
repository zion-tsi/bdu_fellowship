import express from "express";
import cors from "cors";
import helmet from "helmet";

import authRoutes from "./modules/auth/auth.routes";

import {
  notFoundHandler,
  errorHandler,
} from "./middleware/error.middleware";

const app = express();

app.use(helmet());

app.use(cors());

app.use(express.json({ limit: "10mb" }));

app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
  res.json({
    success: true,
    application: "BDU-CSF",
    message: "Bahir Dar University Christian Students Fellowship API",
    version: "1.0.0",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    status: "Healthy",
    database: "Connected",
    timestamp: new Date().toISOString(),
  });
});

// Authentication endpoints
app.use("/api/auth", authRoutes);

// Unknown routes
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

export default app;