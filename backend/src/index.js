import "dotenv/config";
import http from "node:http";
import mongoose from "mongoose";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "./models/User.js";
import Conversation from "./models/Conversation.js";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { enforceSubscriptionAccess } from "./services/subscriptionService.js";

const port = Number(process.env.PORT) || 3000;
const dbConnected = await connectDB();
if (dbConnected) {
  await enforceSubscriptionAccess().catch((err) =>
    console.warn("Subscription enforcement skipped:", err.message),
  );
}
setInterval(() => {
  if (mongoose.connection.readyState === 1) {
    enforceSubscriptionAccess().catch(console.error);
  }
}, 60 * 60 * 1000).unref();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: true,
    credentials: true,
  },
});
io.use(async (socket, next) => {
  try {
    const cookieHeader = socket.handshake.headers.cookie || "";
    const cookieToken = cookieHeader.match(/(?:^|;\s*)echodwell_token=([^;]+)/)?.[1];
    const token = socket.handshake.auth?.token || (cookieToken && decodeURIComponent(cookieToken));
    if (!token) return next(new Error("Authentication required"));
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user || user.status === "suspended" || (decoded.tokenVersion || 0) !== (user.tokenVersion || 0))
      return next(new Error("Your session is unavailable"));
    socket.data.userId = user._id.toString();
    socket.data.tokenVersion = user.tokenVersion || 0;
    next();
  } catch {
    next(new Error("Authentication required"));
  }
});

io.on("connection", (socket) => {
  socket.on("conversation:join", async (id) => {
    if (!mongoose.isValidObjectId(id)) return;
    const currentUser = await User.exists({ _id: socket.data.userId, tokenVersion: socket.data.tokenVersion, status: { $ne: "suspended" } });
    if (!currentUser) return socket.disconnect(true);
    const participant = await Conversation.exists({
      _id: id,
      participants: socket.data.userId,
    });
    if (participant) socket.join(`conversation:${id}`);
  });
});
server.listen(port, "0.0.0.0", () =>
  console.log(`EchoDwell API running on http://0.0.0.0:${port}`),
);
