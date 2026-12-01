import express from "express";
import rateLimit from "express-rate-limit";

import { login, me, logout } from "../controllers/authController.js";
import verifyAdmin from "../middleware/authMiddleware.js";

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

// Public login endpoint
router.post("/login", loginLimiter, login);

// Protected current-admin endpoint; requires Authorization: Bearer <token>
router.get("/me", verifyAdmin, me);

// Client removes its stored JWT on logout.
// This endpoint is informational; it does not revoke the JWT server-side.
router.post("/logout", logout);

export default router;
