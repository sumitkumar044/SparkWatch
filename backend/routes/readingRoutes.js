import express from "express";
import {
  getReadings,
  createReading,
  importCsvReadings,
  getAnalytics,
  getConsumptionSummary,
} from "../controllers/readingController.js";
import { protect, authorize, optionalProtect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/")
  .get(optionalProtect, getReadings)
  .post(optionalProtect, createReading);

router.post("/import-csv", protect, authorize("Admin", "Facility Manager"), importCsvReadings);
router.get("/analytics", optionalProtect, getAnalytics);
router.get("/summary", optionalProtect, getConsumptionSummary);

export default router;
