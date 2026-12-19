import "dotenv/config";

import app from "./app";
import {
  connectDatabase,
  disconnectDatabase,
} from "./config/database";

import {
  notFoundHandler,
  errorHandler,
} from "./middleware/error.middleware";

const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
  try {
    // Connect PostgreSQL
    await connectDatabase();

    // Health check
    app.get("/api/health", (_req, res) => {
      res.status(200).json({
        success: true,
        status: "Healthy",
        database: "Connected",
        timestamp: new Date().toISOString(),
      });
    });

    // Handle unknown routes
    app.use(notFoundHandler);

    // Centralized error handling
    app.use(errorHandler);

    // Start HTTP server
    app.listen(PORT, () => {
      console.log("--------------------------------");
      console.log("BDU-CSF BACKEND");
      console.log("--------------------------------");
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`Health: http://localhost:${PORT}/api/health`);
      console.log("--------------------------------");
    });
  } catch (error) {
    console.error("Failed to start BDU-CSF backend:", error);
    process.exit(1);
  }
};

const shutdown = async (): Promise<void> => {
  console.log("Shutting down BDU-CSF backend...");

  await disconnectDatabase();

  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

startServer();