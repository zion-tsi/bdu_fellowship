"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.me = exports.logout = exports.refresh = exports.login = void 0;
const auth_service_1 = require("./auth.service");
const auth_validation_1 = require("./auth.validation");
const login = async (req, res) => {
    const validation = auth_validation_1.loginSchema.safeParse(req.body);
    if (!validation.success) {
        res.status(400).json({
            success: false,
            message: "Invalid login information",
            errors: validation.error.issues,
        });
        return;
    }
    const { identifier, password, deviceId } = validation.data;
    const result = await (0, auth_service_1.loginUser)(identifier, password, deviceId);
    if (!result) {
        res.status(401).json({
            success: false,
            message: "Invalid credentials or inactive account",
        });
        return;
    }
    res.status(200).json({
        success: true,
        message: "Login successful",
        data: result,
    });
};
exports.login = login;
const refresh = async (req, res) => {
    const validation = auth_validation_1.refreshTokenSchema.safeParse(req.body);
    if (!validation.success) {
        res.status(400).json({
            success: false,
            message: "Invalid refresh token",
        });
        return;
    }
    const result = await (0, auth_service_1.refreshUserToken)(validation.data.refreshToken);
    if (!result) {
        res.status(401).json({
            success: false,
            message: "Refresh token expired, revoked or invalid",
        });
        return;
    }
    res.status(200).json({
        success: true,
        message: "Token refreshed successfully",
        data: result,
    });
};
exports.refresh = refresh;
const logout = async (req, res) => {
    const validation = auth_validation_1.refreshTokenSchema.safeParse(req.body);
    if (!validation.success) {
        res.status(400).json({
            success: false,
            message: "Invalid refresh token",
        });
        return;
    }
    await (0, auth_service_1.logoutUser)(validation.data.refreshToken);
    res.status(200).json({
        success: true,
        message: "Logout successful",
    });
};
exports.logout = logout;
const me = async (req, res) => {
    const user = await (0, auth_service_1.getAuthenticatedUser)(req.auth.userId);
    if (!user || user.accountStatus !== "ACTIVE") {
        res.status(401).json({
            success: false,
            message: "Account is unavailable",
        });
        return;
    }
    res.status(200).json({
        success: true,
        data: user,
    });
};
exports.me = me;
//# sourceMappingURL=auth.controller.js.map