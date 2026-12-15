import { Router } from "express";
import { adminLogin, login, logout, me, register } from "../controllers/authController.js";
import {
  requestEmailVerification,
  verifyEmail,
  requestPasswordReset,
  resetPassword,
} from "../controllers/authTokenController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.post("/register", register);
router.post("/login", login);
router.post("/admin/login", adminLogin);
router.post("/logout", logout);
router.get("/me", protect, me);
router.post("/verify-email", verifyEmail);
router.post("/verification/resend", protect, requestEmailVerification);
router.post("/password/forgot", requestPasswordReset);
router.post("/password/reset", resetPassword);
export default router;
