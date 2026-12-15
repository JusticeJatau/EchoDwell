import "dotenv/config";
import http from "node:http";
import mongoose from "mongoose";
import { Server } from "socket.io";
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
io.on("connection", (socket) => {
  socket.on("conversation:join", (id) => socket.join(`conversation:${id}`));
  socket.on("message:sent", ({ conversationId, message }) =>
    io.to(`conversation:${conversationId}`).emit("message:new", message),
  );
});
server.listen(port, "0.0.0.0", () =>
  console.log(`EchoDwell API running on http://0.0.0.0:${port}`),
);
