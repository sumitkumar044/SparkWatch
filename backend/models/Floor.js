import mongoose from "mongoose";

const floorSchema = new mongoose.Schema(
  {
    floorNumber: {
      type: Number,
      required: [true, "Floor number is required (0 for Ground Floor)"],
    },
    floorName: {
      type: String,
      required: [true, "Floor name is required (e.g. Ground Floor, Floor 1)"],
      trim: true,
    },
    building: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Building",
      required: [true, "Floor must belong to a building"],
    },
    description: {
      type: String,
      trim: true,
    },
    totalRooms: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ["Active", "Maintenance", "Inactive"],
      default: "Active",
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compound index so floor numbers are unique per building
floorSchema.index({ building: 1, floorNumber: 1 }, { unique: true });

// Virtual to populate rooms under this floor
floorSchema.virtual("rooms", {
  ref: "Room",
  localField: "_id",
  foreignField: "floor",
});

const Floor = mongoose.model("Floor", floorSchema);
export default Floor;
