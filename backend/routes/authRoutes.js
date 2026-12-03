import express from "express";
import { register, login, getMe, adminCreateUser } from "../controllers/authController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);

// Admin-only: create Facility Manager / Admin / Resident accounts
router.post("/admin/create-user", protect, authorize("Admin"), adminCreateUser);

export default router;
