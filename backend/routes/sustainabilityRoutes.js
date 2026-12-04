import express from "express";
import {
  getAlerts,
  updateAlertStatus,
  getSavingTargets,
  createSavingTarget,
  getEcoChallenges,
  getNotifications,
} from "../controllers/analyticsAlertsController.js";
import {
  getTariffConfig,
  updateTariffConfig,
  calculateBillEstimate,
  getCarbonFootprint,
  getDynamicLeaderboard,
  getUsageForecast,
} from "../controllers/advancedFeaturesController.js";
import { simulator } from "../services/simulatorService.js";
import { protect, authorize, optionalProtect } from "../middleware/authMiddleware.js";
import { sendResponse } from "../utils/apiResponse.js";

const router = express.Router();

// === ALERTS & ANOMALIES ===
router.get("/alerts", optionalProtect, getAlerts);
router.put("/alerts/:id", protect, authorize("Admin", "Facility Manager"), updateAlertStatus);

// === SAVING TARGETS ===
router.route("/targets")
  .get(optionalProtect, getSavingTargets)
  .post(protect, authorize("Admin", "Facility Manager"), createSavingTarget);

// === ADVANCED FEATURE 2: TARIFF & BILL ESTIMATOR ===
router.get("/tariffs/config", getTariffConfig);
router.put("/tariffs/config", protect, authorize("Admin"), updateTariffConfig);
router.post("/tariffs/estimate", calculateBillEstimate);

// === ADVANCED FEATURE 3: ECO-LEADERBOARD ===
router.get("/challenges", getEcoChallenges);
router.get("/leaderboard/dynamic", getDynamicLeaderboard);

// === ADVANCED FEATURE 4: CARBON FOOTPRINT ===
router.get("/carbon/footprint", getCarbonFootprint);

// === ADVANCED FEATURE 5: LIVE METER READING SIMULATOR CONTROLS ===
router.get("/simulator/status", (req, res) => {
  return sendResponse(res, 200, true, "Simulator status retrieved", simulator.getStatus());
});

router.post("/simulator/start", protect, authorize("Admin", "Facility Manager"), async (req, res) => {
  const status = await simulator.start();
  return sendResponse(res, 200, true, "Telemetry simulator started", status);
});

router.post("/simulator/tick", protect, authorize("Admin", "Facility Manager"), async (req, res, next) => {
  try {
    const ticks = await simulator.runTick();
    return sendResponse(res, 200, true, "Telemetry tick generated", {
      ...simulator.getStatus(),
      isRunning: true,
      ticks,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/simulator/stop", protect, authorize("Admin", "Facility Manager"), (req, res) => {
  const status = simulator.stop();
  return sendResponse(res, 200, true, "Telemetry simulator stopped", status);
});

// === ADVANCED FEATURE 6: USAGE FORECAST ===
router.get("/forecast/predictive", getUsageForecast);

// === NOTIFICATIONS ===
router.get("/notifications", protect, getNotifications);

export default router;
