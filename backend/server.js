// import http from "http";
// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";
// import { Server } from "socket.io";
// import connectDB from "./config/db.js";
// import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

// // Routes imports
// import authRoutes from "./routes/authRoutes.js";
// import buildingRoutes from "./routes/buildingRoutes.js";
// import floorRoomRoutes from "./routes/floorRoomRoutes.js";
// import meterRoutes from "./routes/meterRoutes.js";
// import readingRoutes from "./routes/readingRoutes.js";
// import sustainabilityRoutes from "./routes/sustainabilityRoutes.js";
// import userRoutes from "./routes/userRoutes.js";
// import { simulator } from "./services/simulatorService.js";

// dotenv.config();

// // Connect to MongoDB Database
// connectDB();

// const app = express();
// const server = http.createServer(app);

// const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

// // Configure Socket.io
// const io = new Server(server, {
//   cors: {
//     origin: clientUrl,
//     methods: ["GET", "POST", "PUT", "DELETE"],
//   },
// });

// // Attach socket instance to request so controllers can broadcast real-time telemetry if needed
// simulator.setIO(io);

// app.use((req, res, next) => {
//   req.io = io;
//   next();
// });

// // Middleware
// app.use(cors({ origin: clientUrl }));
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // Health Check API
// app.get("/api/health", (req, res) => {
//   res.json({
//     status: "ok",
//     app: "Spark Watch Energy & Water Monitoring API",
//     version: "1.0.0",
//     architecture: "MVC",
//     timestamp: new Date().toISOString(),
//   });
// });


// // REST API Endpoints
// app.use("/api/auth", authRoutes);
// app.use("/api/buildings", buildingRoutes);
// app.use("/api", floorRoomRoutes); // /api/floors and /api/rooms
// app.use("/api/meters", meterRoutes);
// app.use("/api/readings", readingRoutes);
// app.use("/api", sustainabilityRoutes); // /api/alerts, /api/targets, etc.
// app.use("/api/users", userRoutes);

// // Socket.io Real-Time Telemetry Events
// io.on("connection", (socket) => {
//   console.log(`Socket Client Connected: ${socket.id}`);

//   socket.on("join-building", (buildingId) => {
//     socket.join(`building-${buildingId}`);
//     console.log(`Socket ${socket.id} joined room building-${buildingId}`);
//   });

//   socket.on("disconnect", () => {
//     console.log(`Socket Client Disconnected: ${socket.id}`);
//   });
// });

// // Error handling middleware
// app.use(notFound);
// app.use(errorHandler);

// const PORT = process.env.PORT || 5000;

// server.on("error", (err) => {
//   if (err.code === "EADDRINUSE") {
//     console.error(`Port ${PORT} is already in use. Stop the other server instance before starting a new one.`);
//     process.exit(1);
//   }
//   throw err;
// });

// server.listen(PORT, () => {
//   console.log(`Spark Watch backend running on http://localhost:${PORT}`);
// });



import http from "http";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Server } from "socket.io";

import connectDB from "./config/db.js";
import {
  notFound,
  errorHandler
} from "./middleware/errorMiddleware.js";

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

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

// Frontend URL from environment variable
const clientUrl =
  process.env.CLIENT_URL || "http://localhost:5173";

// Configure Socket.IO
const io = new Server(server, {
  cors: {
    origin: clientUrl,
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

// Attach socket instance to simulator
simulator.setIO(io);

// Attach socket instance to requests
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Middleware
app.use(
  cors({
    origin: clientUrl,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =================================
// ROOT ROUTE - NEWLY ADDED
// =================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Spark Watch Backend is Running!",
    health: "/api/health",
  });
});

// =================================
// HEALTH CHECK API
// =================================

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

// =================================
// REST API ENDPOINTS
// =================================

app.use("/api/auth", authRoutes);
app.use("/api/buildings", buildingRoutes);
app.use("/api", floorRoomRoutes);
app.use("/api/meters", meterRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api", sustainabilityRoutes);
app.use("/api/users", userRoutes);

// =================================
// SOCKET.IO EVENTS
// =================================

io.on("connection", (socket) => {
  console.log(`Socket Client Connected: ${socket.id}`);

  socket.on("join-building", (buildingId) => {
    socket.join(`building-${buildingId}`);

    console.log(
      `Socket ${socket.id} joined room building-${buildingId}`
    );
  });

  socket.on("disconnect", () => {
    console.log(`Socket Client Disconnected: ${socket.id}`);
  });
});

// =================================
// ERROR HANDLING MIDDLEWARE
// =================================

app.use(notFound);
app.use(errorHandler);

// =================================
// SERVER START
// =================================

const PORT = process.env.PORT || 5000;

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `Port ${PORT} is already in use.`
    );
    process.exit(1);
  }

  throw err;
});

// Export app for Vercel
export default app;

// Local development only
if (process.env.NODE_ENV !== "production") {
  server.listen(PORT, () => {
    console.log(
      `Spark Watch backend running on http://localhost:${PORT}`
    );
  });
}
