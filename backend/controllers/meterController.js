import Meter from "../models/Meter.js";
import { getManagerBuildingIds, isBuildingAllowedForUser, isBuildingScopedRole } from "../middleware/authMiddleware.js";
import { sendResponse } from "../utils/apiResponse.js";

// @desc    Get all meters (filter by type: Electricity / Water, building, status)
// @route   GET /api/meters
export const getMeters = async (req, res, next) => {
  try {
    const { meterType, building, status, search, page = 1, limit = 100 } = req.query;
    const query = {};

    if (meterType) query.meterType = meterType;
    if (isBuildingScopedRole(req.user)) {
      const allowedIds = getManagerBuildingIds(req.user);
      if (building) {
        if (!isBuildingAllowedForUser(req.user, building)) {
          return sendResponse(res, 403, false, "Access denied: building is not assigned to you");
        }
        query.building = building;
      } else {
        query.building = { $in: allowedIds };
      }
    } else if (building) {
      query.building = building;
    }
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { meterId: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Meter.countDocuments(query);
    const meters = await Meter.find(query)
      .populate("building", "name code")
      .populate("floor", "floorNumber floorName")
      .populate("room", "roomNumber")
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    return sendResponse(res, 200, true, "Meters retrieved successfully", meters, {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single meter
// @route   GET /api/meters/:id
export const getMeterById = async (req, res, next) => {
  try {
    const meter = await Meter.findById(req.params.id)
      .populate("building", "name code")
      .populate("floor", "floorNumber floorName")
      .populate("room", "roomNumber");

    if (!meter) {
      return sendResponse(res, 404, false, "Meter not found");
    }

    if (!isBuildingAllowedForUser(req.user, meter.building?._id || meter.building)) {
      return sendResponse(res, 403, false, "Access denied: meter belongs to an unassigned building");
    }

    return sendResponse(res, 200, true, "Meter details", meter);
  } catch (error) {
    next(error);
  }
};

// @desc    Register a new meter
// @route   POST /api/meters
export const createMeter = async (req, res, next) => {
  try {
    const {
      meterId,
      name,
      meterType,
      building,
      floor,
      room,
      unitOfMeasurement,
      thresholdLimit,
      model,
      communicationProtocol,
      initialReading,
    } = req.body;

    if (!meterId || !name || !meterType || !building) {
      return sendResponse(
        res,
        400,
        false,
        "Please provide meterId, name, meterType (Electricity/Water), and building ID"
      );
    }

    if (!isBuildingAllowedForUser(req.user, building)) {
      return sendResponse(res, 403, false, "Access denied: you can only register meters for your assigned building(s)");
    }

    const numericInitial =
      initialReading !== undefined && initialReading !== "" ? Number(initialReading) : 0;
    if (isNaN(numericInitial) || numericInitial < 0) {
      return sendResponse(res, 400, false, "Initial reading must be a non-negative number");
    }

    const existingMeter = await Meter.findOne({ meterId: meterId.toUpperCase() });
    if (existingMeter) {
      return sendResponse(res, 400, false, `Meter with ID ${meterId} already exists`);
    }

    const meter = await Meter.create({
      meterId: meterId.toUpperCase(),
      name,
      meterType,
      building,
      floor: floor || null,
      room: room || null,
      unitOfMeasurement,
      thresholdLimit: thresholdLimit || (meterType === "Electricity" ? 500 : 5000),
      model,
      communicationProtocol,
      lastReading: {
        value: numericInitial,
        timestamp: new Date(),
      },
    });

    if (req.io) {
      req.io.to(`building-${meter.building}`).emit("meter-created", meter);
      req.io.emit("meter-created", meter);
    }

    return sendResponse(res, 201, true, "Meter registered successfully", meter);
  } catch (error) {
    next(error);
  }
};

// @desc    Update meter configuration
// @route   PUT /api/meters/:id
export const updateMeter = async (req, res, next) => {
  try {
    const existingMeter = await Meter.findById(req.params.id);
    if (!existingMeter) {
      return sendResponse(res, 404, false, "Meter not found");
    }

    if (!isBuildingAllowedForUser(req.user, existingMeter.building)) {
      return sendResponse(res, 403, false, "Access denied: meter belongs to an unassigned building");
    }

    const updateData = { ...req.body };
    if (updateData.building && !isBuildingAllowedForUser(req.user, updateData.building)) {
      return sendResponse(res, 403, false, "Access denied: target building is not assigned to you");
    }

    if (updateData.initialReading !== undefined && updateData.initialReading !== "") {
      const numericReading = Number(updateData.initialReading);
      if (isNaN(numericReading) || numericReading < 0) {
        return sendResponse(res, 400, false, "Meter reading must be a non-negative number");
      }
      updateData.lastReading = {
        value: numericReading,
        timestamp: new Date(),
      };
    }
    delete updateData.initialReading;

    const meter = await Meter.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!meter) {
      return sendResponse(res, 404, false, "Meter not found");
    }

    if (req.io) {
      req.io.to(`building-${meter.building}`).emit("meter-updated", meter);
      req.io.emit("meter-updated", meter);
    }

    return sendResponse(res, 200, true, "Meter updated successfully", meter);
  } catch (error) {
    next(error);
  }
};
