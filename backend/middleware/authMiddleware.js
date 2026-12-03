import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { sendResponse } from "../utils/apiResponse.js";

// Verify Bearer JWT Token
export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return sendResponse(res, 401, false, "User not found with this token");
      }

      next();
    } catch (error) {
      return sendResponse(res, 401, false, "Not authorized, token failed or expired");
    }
  }

  if (!token) {
    return sendResponse(res, 401, false, "Not authorized, no Bearer token provided");
  }
};

// Optionally attach req.user when Bearer token is present (for scoped GET endpoints)
export const optionalProtect = async (req, res, next) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      const token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");
      if (user) {
        req.user = user;
      }
    } catch {
      // Ignore invalid optional token and continue unauthenticated
    }
  }
  next();
};

// Check if user role is building-scoped (Facility Manager or Resident)
export const isBuildingScopedRole = (user) =>
  user?.role === "Facility Manager" || user?.role === "Resident";

// Normalize assigned building ObjectIds for a Facility Manager or Resident
export const getScopedBuildingIds = (user) => {
  if (!isBuildingScopedRole(user)) return null;
  const ids = new Set();
  if (Array.isArray(user.assignedBuildings)) {
    user.assignedBuildings.forEach((b) => {
      if (b) ids.add(String(b._id || b));
    });
  }
  if (user.assignedBuilding) {
    ids.add(String(user.assignedBuilding._id || user.assignedBuilding));
  }
  return Array.from(ids);
};

// Backward-compatible alias for Facility Manager & Resident building scoping
export const getManagerBuildingIds = getScopedBuildingIds;

// Check whether user can access/manage a specific building ID
export const isBuildingAllowedForUser = (user, buildingId) => {
  if (!isBuildingScopedRole(user)) return true;
  if (!buildingId) return false;
  const allowed = getScopedBuildingIds(user);
  return allowed.includes(String(buildingId._id || buildingId));
};

// Authorize specific roles (e.g. Admin, Facility Manager)
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendResponse(
        res,
        403,
        false,
        `User role '${req.user?.role || "Unknown"}' is not authorized to access this route`
      );
    }
    next();
  };
};
