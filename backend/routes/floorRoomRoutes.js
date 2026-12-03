import express from "express";
import {
  getFloors,
  createFloor,
  getRooms,
  createRoom,
} from "../controllers/floorRoomController.js";
import { protect, authorize, optionalProtect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/floors")
  .get(optionalProtect, getFloors)
  .post(protect, authorize("Admin", "Facility Manager"), createFloor);

router.route("/rooms")
  .get(optionalProtect, getRooms)
  .post(protect, authorize("Admin", "Facility Manager"), createRoom);

export default router;
