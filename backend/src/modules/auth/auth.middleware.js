"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = __importDefault(require("../../config/database"));
const authenticate = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization;
        if (!authorization?.startsWith("Bearer ")) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
            });
            return;
        }
        const token = authorization.split(" ")[1];
        if (!token) {
            res.status(401).json({
                success: false,
                message: "Invalid authentication token",
            });
            return;
        }
        const secret = process.env.ACCESS_TOKEN_SECRET;
        if (!secret) {
            throw new Error("ACCESS_TOKEN_SECRET is not configured");
        }
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        if (typeof decoded === "string" ||
            !decoded.sub ||
            decoded.type !== "access") {
            res.status(401).json({
                success: false,
                message: "Invalid access token",
            });
            return;
        }
        const user = await database_1.default.user.findUnique({
            where: { id: decoded.sub },
            select: {
                id: true,
                accountStatus: true,
            },
        });
        if (!user || user.accountStatus !== "ACTIVE") {
            res.status(401).json({
                success: false,
                message: "Account is inactive",
            });
            return;
        }
        req.auth = {
            userId: user.id,
        };
        next();
    }
    catch {
        res.status(401).json({
            success: false,
            message: "Invalid or expired access token",
        });
    }
};
exports.authenticate = authenticate;
//# sourceMappingURL=auth.middleware.js.map