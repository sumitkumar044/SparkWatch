import express from "express";
import User from "../models/User.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { sendResponse } from "../utils/apiResponse.js";

const router = express.Router();

// @desc    Get all users (Admin only)
// @route   GET /api/users
router.get("/", protect, authorize("Admin"), async (req, res, next) => {
  try {
    const { search, role } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    if (role && role !== "All") {
      query.role = role;
    }

    const users = await User.find(query)
      .populate("assignedBuilding", "name code")
      .populate("assignedBuildings", "name code")
      .sort({ createdAt: -1 });
    return sendResponse(res, 200, true, "Users list retrieved", users);
  } catch (error) {
    next(error);
  }
});

// @desc    Update user role or status (Admin only)
// @route   PUT /api/users/:id
router.put("/:id", protect, authorize("Admin"), async (req, res, next) => {
  try {
    const { role, status, department, assignedBuilding, assignedBuildings } = req.body;
    const updatePayload = {};
    if (role !== undefined) updatePayload.role = role;
    if (status !== undefined) updatePayload.status = status;
    if (department !== undefined) updatePayload.department = department;

    if (assignedBuildings !== undefined || assignedBuilding !== undefined) {
      let list = [];
      if (Array.isArray(assignedBuildings)) {
        list = assignedBuildings.filter(Boolean).map((id) => String(id._id || id));
      } else if (assignedBuilding) {
        list = [String(assignedBuilding._id || assignedBuilding)];
      }
      const unique = [...new Set(list)];
      updatePayload.assignedBuildings = unique;
      updatePayload.assignedBuilding = unique[0] || null;
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updatePayload,
      { new: true, runValidators: true }
    )
      .populate("assignedBuilding", "name code")
      .populate("assignedBuildings", "name code");
    if (!user) {
      return sendResponse(res, 404, false, "User not found");
    }
    return sendResponse(res, 200, true, "User updated successfully", user);
  } catch (error) {
    next(error);
  }
});

// @desc    Delete user (Admin only)
// @route   DELETE /api/users/:id
router.delete("/:id", protect, authorize("Admin"), async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return sendResponse(res, 404, false, "User not found");
    }
    return sendResponse(res, 200, true, "User deleted successfully");
  } catch (error) {
    next(error);
  }
});

export default router;
