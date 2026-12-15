import { Router } from "express";
import rateLimit from "express-rate-limit";
import { adminLogin, login, logout, me, register } from "../controllers/authController.js";
import {
  requestEmailVerification,
  verifyEmail,
  requestPasswordReset,
  resetPassword,
} from "../controllers/authTokenController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
const recoveryLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: "draft-8", message: { message: "Too many requests. Try again later." } });
router.post("/register", register);
router.post("/login", login);
router.post("/admin/login", adminLogin);
router.post("/logout", logout);
router.get("/me", protect, me);
router.post("/verify-email", verifyEmail);
router.post("/verification/resend", recoveryLimiter, requestEmailVerification);
router.post("/password/forgot", recoveryLimiter, requestPasswordReset);
router.post("/password/reset", recoveryLimiter, resetPassword);
export default router;
