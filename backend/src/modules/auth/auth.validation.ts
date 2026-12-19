import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Email, phone or student number is required"),
  password: z.string().min(1, "Password is required"),
  deviceId: z.string().optional(),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(20, "Invalid refresh token"),
});

export type LoginInput = z.infer<typeof loginSchema>;