"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAuthenticatedUser = exports.logoutUser = exports.refreshUserToken = exports.loginUser = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const node_crypto_1 = __importDefault(require("node:crypto"));
const database_1 = __importDefault(require("../../config/database"));
const getAccessSecret = () => {
    const secret = process.env.ACCESS_TOKEN_SECRET;
    if (!secret || secret.length < 32) {
        throw new Error("ACCESS_TOKEN_SECRET must contain at least 32 characters");
    }
    return secret;
};
const hashToken = (token) => {
    return node_crypto_1.default.createHash("sha256").update(token).digest("hex");
};
const generateAccessToken = (userId) => {
    return jsonwebtoken_1.default.sign({ sub: userId, type: "access" }, getAccessSecret(), { expiresIn: "15m" });
};
const generateRefreshToken = () => {
    return node_crypto_1.default.randomBytes(64).toString("hex");
};
const getRefreshExpiry = () => {
    const days = Number(process.env.REFRESH_TOKEN_EXPIRES_IN_DAYS || 30);
    if (!Number.isInteger(days) || days < 1 || days > 90) {
        throw new Error("Refresh token expiry must be between 1 and 90 days");
    }
    return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
};
const loginUser = async (identifier, password, deviceId) => {
    const normalizedIdentifier = identifier.trim();
    const user = await database_1.default.user.findFirst({
        where: {
            OR: [
                { email: normalizedIdentifier.toLowerCase() },
                { phone: normalizedIdentifier },
                {
                    student: {
                        is: {
                            studentNumber: normalizedIdentifier,
                        },
                    },
                },
            ],
        },
        include: {
            student: true,
        },
    });
    if (!user ||
        !user.passwordHash ||
        user.accountStatus !== "ACTIVE") {
        return null;
    }
    const passwordMatches = await bcrypt_1.default.compare(password, user.passwordHash);
    if (!passwordMatches) {
        return null;
    }
    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken();
    await database_1.default.refreshToken.create({
        data: {
            userId: user.id,
            tokenHash: hashToken(refreshToken),
            deviceId,
            expiresAt: getRefreshExpiry(),
        },
    });
    await database_1.default.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
    });
    return {
        accessToken,
        refreshToken,
        user: {
            id: user.id,
            email: user.email,
            phone: user.phone,
            accountStatus: user.accountStatus,
            student: user.student,
        },
    };
};
exports.loginUser = loginUser;
const refreshUserToken = async (oldToken) => {
    const tokenHash = hashToken(oldToken);
    const now = new Date();
    const storedToken = await database_1.default.refreshToken.findUnique({
        where: { tokenHash },
        include: { user: true },
    });
    if (!storedToken ||
        storedToken.revokedAt ||
        storedToken.expiresAt <= now ||
        storedToken.user.accountStatus !== "ACTIVE") {
        return null;
    }
    const newRefreshToken = generateRefreshToken();
    const result = await database_1.default.$transaction(async (tx) => {
        // Only one refresh request can rotate this token.
        const revoked = await tx.refreshToken.updateMany({
            where: {
                id: storedToken.id,
                revokedAt: null,
                expiresAt: { gt: now },
            },
            data: {
                revokedAt: now,
            },
        });
        if (revoked.count !== 1) {
            return false;
        }
        await tx.refreshToken.create({
            data: {
                userId: storedToken.userId,
                tokenHash: hashToken(newRefreshToken),
                deviceId: storedToken.deviceId,
                expiresAt: getRefreshExpiry(),
            },
        });
        return true;
    });
    if (!result) {
        return null;
    }
    return {
        accessToken: generateAccessToken(storedToken.userId),
        refreshToken: newRefreshToken,
    };
};
exports.refreshUserToken = refreshUserToken;
const logoutUser = async (refreshToken) => {
    await database_1.default.refreshToken.updateMany({
        where: {
            tokenHash: hashToken(refreshToken),
            revokedAt: null,
        },
        data: {
            revokedAt: new Date(),
        },
    });
};
exports.logoutUser = logoutUser;
const getAuthenticatedUser = async (userId) => {
    return database_1.default.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            email: true,
            phone: true,
            accountStatus: true,
            student: true,
            roleAssignments: {
                where: { revokedAt: null },
                include: {
                    role: true,
                    campus: true,
                    batch: true,
                    team: true,
                },
            },
        },
    });
};
exports.getAuthenticatedUser = getAuthenticatedUser;
//# sourceMappingURL=auth.service.js.map