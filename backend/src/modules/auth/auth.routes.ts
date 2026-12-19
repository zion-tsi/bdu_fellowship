import { Router } from "express";

import {
  login,
  refresh,
  logout,
  me,
} from "./auth.controller";

import { authenticate } from "./auth.middleware";

import { rateLimit } from "express-rate-limit";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

router.post("/login", loginLimiter, login);

router.post("/refresh", refresh);

router.post("/logout", logout);

router.get("/me", authenticate, me);

export default router;