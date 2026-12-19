"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.refreshTokenSchema = exports.loginSchema = void 0;
const zod_1 = require("zod");
exports.loginSchema = zod_1.z.object({
    identifier: zod_1.z.string().trim().min(1, "Email, phone or student number is required"),
    password: zod_1.z.string().min(1, "Password is required"),
    deviceId: zod_1.z.string().optional(),
});
exports.refreshTokenSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(20, "Invalid refresh token"),
});
//# sourceMappingURL=auth.validation.js.map