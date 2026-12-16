import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/authRoutes.js";
import propertyRoutes from "./routes/propertyRoutes.js";
import billingRoutes from "./routes/billingRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import agentRoutes from "./routes/agentRoutes.js";
import conversationRoutes from "./routes/conversationRoutes.js";
import inspectionRoutes from "./routes/inspectionRoutes.js";
import mediaRoutes from "./routes/mediaRoutes.js";
import savedPropertyRoutes from "./routes/savedPropertyRoutes.js";
import { signedMedia } from "./middleware/signedMedia.js";
import { redisCache } from "./middleware/redisCache.js";
import { webhook } from "./controllers/billingController.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { filterSeedProperties, seedProperties } from "./data/seedData.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDist = path.resolve(__dirname, "../../frontend/dist");

const app = express();
app.use(
  helmet({
    contentSecurityPolicy: false,
    xFrameOptions: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);
app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);
app.post(
  "/api/billing/webhook",
  express.raw({
    type: "application/json",
    verify: (req, _res, buffer) => {
      req.rawBody = buffer;
    },
  }),
  (req, res, next) => {
    req.body = JSON.parse(req.rawBody.toString());
    webhook(req, res, next);
  },
);
app.use(express.json({ limit: "8mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
  }),
);
app.get("/api/health", (_req, res) =>
  res.json({ status: "ok", name: "EchoDwell API" }),
);
app.use("/api/auth", authRoutes);
app.use("/api/properties", signedMedia, propertyRoutes);
app.use("/api/billing", signedMedia, billingRoutes);
app.use("/api/admin", signedMedia, adminRoutes);
app.use("/api/agents", agentRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/inspections", inspectionRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/saved-properties", savedPropertyRoutes);

if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.use((req, res, next) => {
    if (req.path.startsWith("/api") || req.method !== "GET") return next();
    res.sendFile(path.join(frontendDist, "index.html"));
  });
}

app.use(notFound);
app.use((err, req, res, next) => {
  if (
    err.name === "MongooseError" ||
    err.name === "MongoNetworkError" ||
    err.name === "MongoServerSelectionError" ||
    err.message?.includes("buffering timed out") ||
    err.message?.includes("Client must be connected")
  ) {
    console.warn("[AI Studio] Database offline — returning mock empty response");
    if (req.method === "GET") {
      if (req.path === "/api/properties") {
        return res.json(filterSeedProperties(req.query));
      }
      if (req.path.startsWith("/api/properties/") && req.path !== "/api/properties/mine") {
        const slug = req.path.replace("/api/properties/", "").replace(/\/$/, "");
        const match = seedProperties.find((item) => item.slug === slug);
        if (match) return res.json({ property: match });
        return res.status(404).json({ message: "Property not found" });
      }
      if (
        req.path === "/api/properties/mine" ||
        req.path === "/api/admin/properties/pending"
      ) {
        return res.json({ properties: [], total: 0, page: 1, pages: 1 });
      }
      if (req.path === "/api/conversations")
        return res.json({ conversations: [] });
      if (req.path === "/api/inspections") return res.json({ inspections: [] });
      if (req.path === "/api/agents") return res.json({ authorizations: [] });
      if (req.path === "/api/admin/organizations")
        return res.json({ organizations: [] });
      return res.json(
        req.path.endsWith("s") || req.path.endsWith("s/") ? [] : {},
      );
    }
    return res.status(503).json({
      message: "Service temporarily unavailable (database offline)",
      error: "Service temporarily unavailable (database offline)",
    });
  }
  next(err);
});
app.use(errorHandler);
export default app;
