"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const app_1 = __importDefault(require("./app"));
const database_1 = require("./config/database");
const error_middleware_1 = require("./middleware/error.middleware");
const PORT = process.env.PORT || 5000;
const startServer = async () => {
    try {
        // Connect PostgreSQL
        await (0, database_1.connectDatabase)();
        // Health check
        app_1.default.get("/api/health", (_req, res) => {
            res.status(200).json({
                success: true,
                status: "Healthy",
                database: "Connected",
                timestamp: new Date().toISOString(),
            });
        });
        // Handle unknown routes
        app_1.default.use(error_middleware_1.notFoundHandler);
        // Centralized error handling
        app_1.default.use(error_middleware_1.errorHandler);
        // Start HTTP server
        app_1.default.listen(PORT, () => {
            console.log("--------------------------------");
            console.log("BDU-CSF BACKEND");
            console.log("--------------------------------");
            console.log(`Server: http://localhost:${PORT}`);
            console.log(`Health: http://localhost:${PORT}/api/health`);
            console.log("--------------------------------");
        });
    }
    catch (error) {
        console.error("Failed to start BDU-CSF backend:", error);
        process.exit(1);
    }
};
const shutdown = async () => {
    console.log("Shutting down BDU-CSF backend...");
    await (0, database_1.disconnectDatabase)();
    process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
startServer();
//# sourceMappingURL=server.js.map