import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";

import prisma from "../../config/database";

const getAccessSecret = (): string => {
  const secret = process.env.ACCESS_TOKEN_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("ACCESS_TOKEN_SECRET must contain at least 32 characters");
  }

  return secret;
};

const hashToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

const generateAccessToken = (userId: string): string => {
  return jwt.sign(
    { sub: userId, type: "access" },
    getAccessSecret(),
    { expiresIn: "15m" }
  );
};

const generateRefreshToken = (): string => {
  return crypto.randomBytes(64).toString("hex");
};

const getRefreshExpiry = (): Date => {
  const days = Number(process.env.REFRESH_TOKEN_EXPIRES_IN_DAYS || 30);

  if (!Number.isInteger(days) || days < 1 || days > 90) {
    throw new Error("Refresh token expiry must be between 1 and 90 days");
  }

  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
};

export const loginUser = async (
  identifier: string,
  password: string,
  deviceId?: string
) => {
  const normalizedIdentifier = identifier.trim();

  const user = await prisma.user.findFirst({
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

  if (
    !user ||
    !user.passwordHash ||
    user.accountStatus !== "ACTIVE"
  ) {
    return null;
  }

  const passwordMatches = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!passwordMatches) {
    return null;
  }

  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken();

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      deviceId,
      expiresAt: getRefreshExpiry(),
    },
  });

  await prisma.user.update({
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

export const refreshUserToken = async (oldToken: string) => {
  const tokenHash = hashToken(oldToken);
  const now = new Date();

  const storedToken = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (
    !storedToken ||
    storedToken.revokedAt ||
    storedToken.expiresAt <= now ||
    storedToken.user.accountStatus !== "ACTIVE"
  ) {
    return null;
  }

  const newRefreshToken = generateRefreshToken();

  const result = await prisma.$transaction(async (tx) => {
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

export const logoutUser = async (refreshToken: string) => {
  await prisma.refreshToken.updateMany({
    where: {
      tokenHash: hashToken(refreshToken),
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
};

export const getAuthenticatedUser = async (userId: string) => {
  return prisma.user.findUnique({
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