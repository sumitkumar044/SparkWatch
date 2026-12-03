import express from "express";
import {
  getMeters,
  getMeterById,
  createMeter,
  updateMeter,
} from "../controllers/meterController.js";
import { protect, authorize, optionalProtect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/")
  .get(optionalProtect, getMeters)
  .post(protect, authorize("Admin", "Facility Manager"), createMeter);

router.route("/:id")
  .get(optionalProtect, getMeterById)
  .put(protect, authorize("Admin", "Facility Manager"), updateMeter);

export default router;
