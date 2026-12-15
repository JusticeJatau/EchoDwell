import crypto from "node:crypto";
import User from "../models/User.js";
import AuthToken from "../models/AuthToken.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendEmail, emailButton } from "../services/emailService.js";

const hash = (value) => crypto.createHash("sha256").update(value).digest("hex");
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const tokenUrl = (path, token) => `${(process.env.CLIENT_URL || "http://localhost:5173").replace(/\/$/, "")}${path}?token=${encodeURIComponent(token)}`;

async function issueToken(user, purpose) {
  await AuthToken.deleteMany({ user: user._id, purpose, usedAt: { $exists: false } });
  const raw = crypto.randomBytes(32).toString("hex");
  await AuthToken.create({
    user: user._id,
    tokenHash: hash(raw),
    purpose,
    expiresAt: new Date(Date.now() + (purpose === "password_reset" ? 30 : 24 * 60) * 60 * 1000),
  });
  return raw;
}

export async function sendVerificationEmail(user) {
  const token = await issueToken(user, "email_verification");
  const url = tokenUrl("/verify-email", token);
  const safeName = escapeHtml(user.name);
  return sendEmail({
    to: user.email,
    subject: "Verify your EchoDwell email",
    html: `<p>Hello ${safeName},</p><p>Confirm your email address to finish setting up your EchoDwell account.</p>${emailButton(url, "Verify email")}<p>This link expires in 24 hours. If you did not create this account, ignore this message.</p>`,
    text: `Verify your EchoDwell email: ${url}`,
    idempotencyKey: `verify-${user._id}-${hash(token)}`,
  });
}

export const requestEmailVerification = asyncHandler(async (req, res) => {
  const user = req.user?._id
    ? await User.findById(req.user._id)
    : await User.findOne({ email: String(req.body.email || "").trim().toLowerCase() });
  if (user && !user.emailVerified) await sendVerificationEmail(user);
  res.json({ message: "If the account exists and still needs verification, a new link has been sent." });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const raw = String(req.body.token || "");
  if (!/^[a-f0-9]{64}$/i.test(raw)) throw new ApiError(400, "This verification link is invalid or expired");
  const token = await AuthToken.findOneAndUpdate(
    { tokenHash: hash(raw), purpose: "email_verification", usedAt: { $exists: false }, expiresAt: { $gt: new Date() } },
    { $set: { usedAt: new Date() } },
    { new: true },
  );
  if (!token) throw new ApiError(400, "This verification link is invalid or expired");
  await User.updateOne({ _id: token.user }, { $set: { emailVerified: true, emailVerifiedAt: new Date() } });
  res.json({ message: "Email verified. You can now sign in." });
});

export const requestPasswordReset = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const user = await User.findOne({ email });
  if (user) {
    const token = await issueToken(user, "password_reset");
    const url = tokenUrl("/reset-password", token);
    const safeName = escapeHtml(user.name);
    await sendEmail({
      to: user.email,
      subject: "Reset your EchoDwell password",
      html: `<p>Hello ${user.name},</p><p>Use the link below to choose a new password. The link expires in 30 minutes.</p>${emailButton(url, "Reset password")}<p>If you did not request this, you can ignore this email.</p>`,
      text: `Reset your EchoDwell password: ${url}`,
      idempotencyKey: `reset-${user._id}-${hash(token)}`,
    });
  }
  res.json({ message: "If an account exists for that email, a reset link has been sent." });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const raw = String(req.body.token || "");
  const password = String(req.body.password || "");
  if (!/^[a-f0-9]{64}$/i.test(raw)) throw new ApiError(400, "This reset link is invalid or expired");
  if (password.length < 8) throw new ApiError(400, "Password must be at least 8 characters");
  const token = await AuthToken.findOneAndUpdate(
    { tokenHash: hash(raw), purpose: "password_reset", usedAt: { $exists: false }, expiresAt: { $gt: new Date() } },
    { $set: { usedAt: new Date() } },
    { new: true },
  );
  if (!token) throw new ApiError(400, "This reset link is invalid or expired");
  const user = await User.findById(token.user);
  if (!user) throw new ApiError(400, "This reset link is invalid or expired");
  user.password = password;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();
  await AuthToken.deleteMany({ user: user._id, purpose: "password_reset" });
  res.json({ message: "Password updated. You can now sign in." });
});
