import Floor from "../models/Floor.js";
import Room from "../models/Room.js";
import Building from "../models/Building.js";
import { getManagerBuildingIds, isBuildingAllowedForUser, isBuildingScopedRole } from "../middleware/authMiddleware.js";
import { sendResponse } from "../utils/apiResponse.js";

// @desc    Get all floors (optionally filter by building)
// @route   GET /api/floors
export const getFloors = async (req, res, next) => {
  try {
    const { buildingId } = req.query;
    const query = {};

    if (isBuildingScopedRole(req.user)) {
      const allowedIds = getManagerBuildingIds(req.user);
      if (buildingId) {
        if (!isBuildingAllowedForUser(req.user, buildingId)) {
          return sendResponse(res, 403, false, "Access denied: building is not assigned to you");
        }
        query.building = buildingId;
      } else {
        query.building = { $in: allowedIds };
      }
    } else if (buildingId) {
      query.building = buildingId;
    }

    const floors = await Floor.find(query).populate("building", "name code").sort({ floorNumber: 1 });
    return sendResponse(res, 200, true, "Floors retrieved", floors);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a floor
// @route   POST /api/floors
export const createFloor = async (req, res, next) => {
  try {
    const { floorNumber, floorName, building, description } = req.body;

    if (floorNumber === undefined || !floorName || !building) {
      return sendResponse(res, 400, false, "Please provide floorNumber, floorName and building ID");
    }

    if (!isBuildingAllowedForUser(req.user, building)) {
      return sendResponse(res, 403, false, "Access denied: you can only create floors in your assigned building(s)");
    }

    const floor = await Floor.create({
      floorNumber,
      floorName,
      building,
      description,
    });

    // Increment building's floor count
    await Building.findByIdAndUpdate(building, { $inc: { "details.totalFloors": 1 } });

    return sendResponse(res, 201, true, "Floor created successfully", floor);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all rooms (optionally filter by building or floor)
// @route   GET /api/rooms
export const getRooms = async (req, res, next) => {
  try {
    const { buildingId, floorId, search } = req.query;
    const query = {};

    if (isBuildingScopedRole(req.user)) {
      const allowedIds = getManagerBuildingIds(req.user);
      if (buildingId) {
        if (!isBuildingAllowedForUser(req.user, buildingId)) {
          return sendResponse(res, 403, false, "Access denied: building is not assigned to you");
        }
        query.building = buildingId;
      } else {
        query.building = { $in: allowedIds };
      }
    } else if (buildingId) {
      query.building = buildingId;
    }

    if (floorId) query.floor = floorId;
    if (search) query.roomNumber = { $regex: search, $options: "i" };

    const rooms = await Room.find(query)
      .populate("building", "name code")
      .populate("floor", "floorNumber floorName")
      .sort({ roomNumber: 1 });

    return sendResponse(res, 200, true, "Rooms retrieved", rooms);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a room
// @route   POST /api/rooms
export const createRoom = async (req, res, next) => {
  try {
    const { roomNumber, roomType, floor, building, capacity, acUnits, waterFixtures } = req.body;

    if (!roomNumber || !floor || !building) {
      return sendResponse(res, 400, false, "Please provide roomNumber, floor and building IDs");
    }

    if (!isBuildingAllowedForUser(req.user, building)) {
      return sendResponse(res, 403, false, "Access denied: you can only create rooms in your assigned building(s)");
    }

    const room = await Room.create({
      roomNumber,
      roomType,
      floor,
      building,
      capacity,
      acUnits,
      waterFixtures,
    });

    // Update floor's totalRooms count
    await Floor.findByIdAndUpdate(floor, { $inc: { totalRooms: 1 } });

    return sendResponse(res, 201, true, "Room created successfully", room);
  } catch (error) {
    next(error);
  }
};
