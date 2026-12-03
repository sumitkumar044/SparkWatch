import Building from "../models/Building.js";
import Floor from "../models/Floor.js";
import Room from "../models/Room.js";
import { getManagerBuildingIds, isBuildingAllowedForUser, isBuildingScopedRole } from "../middleware/authMiddleware.js";
import { sendResponse } from "../utils/apiResponse.js";

// @desc    Get all buildings with optional search and pagination
// @route   GET /api/buildings
// @access  Public / Protected
export const getBuildings = async (req, res, next) => {
  try {
    const { search, category, page = 1, limit = 10 } = req.query;
    const query = {};

    if (isBuildingScopedRole(req.user)) {
      query._id = { $in: getManagerBuildingIds(req.user) };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { code: { $regex: search, $options: "i" } },
      ];
    }

    if (category && category !== "All") {
      query.category = category;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Building.countDocuments(query);
    const buildings = await Building.find(query)
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, true, "Buildings fetched successfully", buildings, {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single building by ID with populated floors and rooms
// @route   GET /api/buildings/:id
// @access  Public / Protected
export const getBuildingById = async (req, res, next) => {
  try {
    const building = await Building.findById(req.params.id);
    if (!building) {
      return sendResponse(res, 404, false, "Building not found");
    }

    if (!isBuildingAllowedForUser(req.user, building._id)) {
      return sendResponse(res, 403, false, "Access denied: this building is not assigned to you");
    }

    const floors = await Floor.find({ building: building._id }).populate("rooms");

    return sendResponse(res, 200, true, "Building retrieved", {
      ...building.toObject(),
      floors,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new building
// @route   POST /api/buildings
// @access  Private (Admin / Facility Manager)
export const createBuilding = async (req, res, next) => {
  try {
    const { name, code, category, address, details, efficiencyRating } = req.body;

    if (!name || !code) {
      return sendResponse(res, 400, false, "Please provide building name and unique code");
    }

    const building = await Building.create({
      name,
      code,
      category,
      address,
      details,
      efficiencyRating,
    });

    return sendResponse(res, 201, true, "Building created successfully", building);
  } catch (error) {
    next(error);
  }
};

// @desc    Update building
// @route   PUT /api/buildings/:id
// @access  Private (Admin / Facility Manager)
export const updateBuilding = async (req, res, next) => {
  try {
    const building = await Building.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!building) {
      return sendResponse(res, 404, false, "Building not found");
    }

    return sendResponse(res, 200, true, "Building updated successfully", building);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete building
// @route   DELETE /api/buildings/:id
// @access  Private (Admin)
export const deleteBuilding = async (req, res, next) => {
  try {
    const building = await Building.findByIdAndDelete(req.params.id);
    if (!building) {
      return sendResponse(res, 404, false, "Building not found");
    }

    // Cascade delete floors and rooms under this building
    await Floor.deleteMany({ building: req.params.id });
    await Room.deleteMany({ building: req.params.id });

    return sendResponse(res, 200, true, "Building and associated floors/rooms deleted");
  } catch (error) {
    next(error);
  }
};
