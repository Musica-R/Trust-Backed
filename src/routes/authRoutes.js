import express from "express";
import rateLimit from "express-rate-limit";

import { login, me, logout } from "../controllers/authController.js";

import verifyAdmin from "../middleware/authMiddleware.js";

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true, // only wrong passwords count, so the client is never locked out by normal use
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

// Admin login
router.post("/login", loginLimiter, login);

// Check current admin session
router.get("/me", verifyAdmin, me);

// Admin logout
router.post("/logout", logout);

export default router;