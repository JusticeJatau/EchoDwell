import mongoose from "mongoose";

const authTokenSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  tokenHash: { type: String, required: true, unique: true },
  purpose: { type: String, enum: ["email_verification", "password_reset"], required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
  usedAt: Date,
}, { timestamps: true });

export default mongoose.model("AuthToken", authTokenSchema);
