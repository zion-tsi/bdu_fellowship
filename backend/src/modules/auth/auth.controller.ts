import { Request, Response } from "express";

import {
  loginUser,
  refreshUserToken,
  logoutUser,
  getAuthenticatedUser,
} from "./auth.service";

import {
  loginSchema,
  refreshTokenSchema,
} from "./auth.validation";

export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid login information",
      errors: validation.error.issues,
    });
    return;
  }

  const { identifier, password, deviceId } = validation.data;

  const result = await loginUser(identifier, password, deviceId);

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

export const refresh = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = refreshTokenSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid refresh token",
    });
    return;
  }

  const result = await refreshUserToken(
    validation.data.refreshToken
  );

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

export const logout = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = refreshTokenSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid refresh token",
    });
    return;
  }

  await logoutUser(validation.data.refreshToken);

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

export const me = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = await getAuthenticatedUser(req.auth!.userId);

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