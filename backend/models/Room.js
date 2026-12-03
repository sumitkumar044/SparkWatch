import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, "Room number / identifier is required (e.g. 101, Lab-G04)"],
      trim: true,
    },
    roomType: {
      type: String,
      enum: ["Dormitory", "Classroom", "Laboratory", "Office", "Dining Hall", "Washroom", "Server Room", "Utility"],
      default: "Dormitory",
    },
    floor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Floor",
      required: [true, "Room must belong to a floor"],
    },
    building: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Building",
      required: [true, "Room must specify its building"],
    },
    capacity: {
      type: Number,
      default: 1,
      min: 0,
    },
    acUnits: {
      type: Number,
      default: 0,
      min: 0,
    },
    waterFixtures: {
      type: Number,
      default: 1,
      min: 0,
    },
    status: {
      type: String,
      enum: ["Occupied", "Vacant", "Maintenance", "Reserved"],
      default: "Occupied",
    },
  },
  {
    timestamps: true,
  }
);

// Compound index so room number is unique within the same building and floor
roomSchema.index({ building: 1, floor: 1, roomNumber: 1 }, { unique: true });

const Room = mongoose.model("Room", roomSchema);
export default Room;
