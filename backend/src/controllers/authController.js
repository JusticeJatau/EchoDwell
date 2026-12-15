import User from "../models/User.js";
import Organization from "../models/Organization.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendAuth } from "../utils/token.js";
import { sendVerificationEmail } from "./authTokenController.js";

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, accountType = "seeker", organizationName } = req.body;
  if (!name || !email || !password) throw new ApiError(400, "Name, email and password are required");
  if (String(password).length < 8) throw new ApiError(400, "Password must be at least 8 characters");
  const normalizedEmail = String(email).trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) throw new ApiError(409, "An account already exists with this email");
  const roleMap = { seeker: "seeker", owner: "owner", agent: "agent", agency: "agency_admin" };
  const role = roleMap[accountType];
  if (!role) throw new ApiError(400, "Choose a valid account type");
  const user = await User.create({ name, email: normalizedEmail, phone, password, role, emailVerified: false });
  if (["owner", "agent", "agency_admin"].includes(role)) {
    const organization = await Organization.create({
      name: organizationName || name,
      type: role === "agency_admin" ? "agency" : "individual",
      owner: user._id,
      subscription: { planType: role === "agency_admin" ? "agency" : "individual" },
    });
    user.organization = organization._id;
    await user.save();
  }
  await sendVerificationEmail(user);
  res.status(201).json({ message: "Account created. Check your email for a verification link." });
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email?.trim().toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(req.body.password))) throw new ApiError(401, "Invalid email or password");
  if (user.role === "platform_admin") throw new ApiError(403, "Use the EchoDwell administration portal to sign in");
  if (!user.emailVerified) throw new ApiError(403, "Verify your email before signing in");
  if (user.status !== "active") throw new ApiError(403, "Your account is not active");
  user.lastLoginAt = new Date();
  await user.save();
  sendAuth(res, user);
});

export const adminLogin = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email?.trim().toLowerCase(), role: "platform_admin" }).select("+password");
  if (!user || !(await user.comparePassword(req.body.password))) throw new ApiError(401, "Invalid administrator credentials");
  if (user.status === "suspended") throw new ApiError(403, "This administrator account is suspended");
  if (!user.emailVerified) throw new ApiError(403, "Verify the administrator email before signing in");
  user.lastLoginAt = new Date();
  await user.save();
  sendAuth(res, user);
});

export const logout = (_req, res) => {
  res.clearCookie("echodwell_token");
  res.json({ message: "Signed out successfully" });
};
export const me = asyncHandler(async (req, res) => res.json({ user: req.user.toSafeObject() }));
