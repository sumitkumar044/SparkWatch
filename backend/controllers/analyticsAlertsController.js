import Alert from "../models/Alert.js";
import SavingTarget from "../models/SavingTarget.js";
import EcoChallenge from "../models/EcoChallenge.js";
import Notification from "../models/Notification.js";
import { getManagerBuildingIds, isBuildingAllowedForUser, isBuildingScopedRole } from "../middleware/authMiddleware.js";
import { sendResponse } from "../utils/apiResponse.js";

// === ALERTS CONTROLLERS ===
export const getAlerts = async (req, res, next) => {
  try {
    const { status, alertType, category } = req.query;
    const query = {};
    if (status) query.status = status;
    if (alertType) query.alertType = alertType;
    if (category) query.category = category;

    if (isBuildingScopedRole(req.user)) {
      query.building = { $in: getManagerBuildingIds(req.user) };
    }

    const alerts = await Alert.find(query)
      .populate("meter", "meterId name meterType")
      .populate("building", "name code")
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, true, "Alerts retrieved", alerts);
  } catch (error) {
    next(error);
  }
};

export const updateAlertStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const existingAlert = await Alert.findById(req.params.id);
    if (!existingAlert) {
      return sendResponse(res, 404, false, "Alert not found");
    }

    if (!isBuildingAllowedForUser(req.user, existingAlert.building)) {
      return sendResponse(res, 403, false, "Access denied: alert belongs to an unassigned building");
    }

    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      {
        status,
        resolvedBy: req.user?._id,
        resolvedAt: status === "Resolved" ? new Date() : null,
      },
      { new: true }
    );

    return sendResponse(res, 200, true, "Alert status updated", alert);
  } catch (error) {
    next(error);
  }
};

// === SAVING TARGETS CONTROLLERS ===
export const getSavingTargets = async (req, res, next) => {
  try {
    const query = {};
    if (isBuildingScopedRole(req.user)) {
      const allowedIds = getManagerBuildingIds(req.user);
      query.$or = [{ building: { $in: allowedIds } }, { building: null }];
    }

    const targets = await SavingTarget.find(query)
      .populate("building", "name code")
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, true, "Saving targets retrieved", targets);
  } catch (error) {
    next(error);
  }
};

export const createSavingTarget = async (req, res, next) => {
  try {
    if (req.user?.role === "Facility Manager" && !isBuildingAllowedForUser(req.user, req.body.building)) {
      return sendResponse(
        res,
        403,
        false,
        "Access denied: you can only create saving targets for your assigned building(s)"
      );
    }

    const target = await SavingTarget.create({
      ...req.body,
      createdBy: req.user?._id,
    });
    return sendResponse(res, 201, true, "Saving target created", target);
  } catch (error) {
    next(error);
  }
};

// === ECO CHALLENGES CONTROLLERS ===
export const getEcoChallenges = async (req, res, next) => {
  try {
    const challenges = await EcoChallenge.find({ isActive: true })
      .populate("participatingBuildings", "name code efficiencyRating")
      .populate("leaderboardScores.building", "name code");

    return sendResponse(res, 200, true, "Eco challenges retrieved", challenges);
  } catch (error) {
    next(error);
  }
};

// === NOTIFICATIONS CONTROLLERS ===
export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);

    return sendResponse(res, 200, true, "User notifications", notifications);
  } catch (error) {
    next(error);
  }
};
