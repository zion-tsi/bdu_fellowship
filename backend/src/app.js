"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const auth_routes_1 = __importDefault(require("./modules/auth/auth.routes"));
const error_middleware_1 = require("./middleware/error.middleware");
const app = (0, express_1.default)();
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: "10mb" }));
app.use(express_1.default.urlencoded({ extended: true }));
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
app.use("/api/auth", auth_routes_1.default);
// Unknown routes
app.use(error_middleware_1.notFoundHandler);
// Error handler
app.use(error_middleware_1.errorHandler);
exports.default = app;
//# sourceMappingURL=app.js.map