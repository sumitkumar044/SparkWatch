import http from "http";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Server } from "socket.io";

import connectDB from "./config/db.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

// Routes imports
import authRoutes from "./routes/authRoutes.js";
import buildingRoutes from "./routes/buildingRoutes.js";
import floorRoomRoutes from "./routes/floorRoomRoutes.js";
import meterRoutes from "./routes/meterRoutes.js";
import readingRoutes from "./routes/readingRoutes.js";
import sustainabilityRoutes from "./routes/sustainabilityRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import { simulator } from "./services/simulatorService.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

// Build allowed CORS origins list (supports comma-separated CLIENT_URL)
const normalizeOrigin = (url) => (url ? url.trim().replace(/\/+$/, "") : "");

const envOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = new Set([
  "https://spark-watch-ojtt.vercel.app",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  ...envOrigins,
]);

const corsOriginHandler = (origin, callback) => {
  // Allow requests with no origin (curl, health checks, server-to-server)
  if (!origin) return callback(null, true);
  const cleanOrigin = normalizeOrigin(origin);
  if (allowedOrigins.has(cleanOrigin)) {
    return callback(null, true);
  }
  return callback(new Error(`CORS blocked for origin: ${origin}`));
};

const corsOptions = {
  origin: corsOriginHandler,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

// Configure Socket.IO
const io = new Server(server, {
  cors: {
    origin: corsOriginHandler,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

// Attach socket instance to simulator & requests
simulator.setIO(io);

app.use((req, res, next) => {
  req.io = io;
  next();
});

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root & Health Check API (before DB middleware so health checks respond immediately)
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Spark Watch Backend is Running!",
    health: "/api/health",
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "ok",
    app: "Spark Watch Energy & Water Monitoring API",
    version: "1.0.0",
    architecture: "MVC",
    timestamp: new Date().toISOString(),
  });
});

// Ensure MongoDB is connected on every serverless/local API request
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// REST API Endpoints
app.use("/api/auth", authRoutes);
app.use("/api/buildings", buildingRoutes);
app.use("/api", floorRoomRoutes);
app.use("/api/meters", meterRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api", sustainabilityRoutes);
app.use("/api/users", userRoutes);

// Socket.IO Events
io.on("connection", (socket) => {
  console.log(`Socket Client Connected: ${socket.id}`);

  socket.on("join-building", (buildingId) => {
    socket.join(`building-${buildingId}`);
    console.log(`Socket ${socket.id} joined room building-${buildingId}`);
  });

  socket.on("disconnect", () => {
    console.log(`Socket Client Disconnected: ${socket.id}`);
  });
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use.`);
    process.exit(1);
  }
  throw err;
});

// Export app for Vercel
export default app;

// Local development only
if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
  connectDB().catch(() => {});
  server.listen(PORT, () => {
    console.log(`Spark Watch backend running on http://localhost:${PORT}`);
  });
}
