import express from "express";
import {
  getBuildings,
  getBuildingById,
  createBuilding,
  updateBuilding,
  deleteBuilding,
} from "../controllers/buildingController.js";
import { protect, authorize, optionalProtect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/")
  .get(optionalProtect, getBuildings)
  .post(protect, authorize("Admin"), createBuilding);

router.route("/:id")
  .get(optionalProtect, getBuildingById)
  .put(protect, authorize("Admin"), updateBuilding)
  .delete(protect, authorize("Admin"), deleteBuilding);

export default router;
