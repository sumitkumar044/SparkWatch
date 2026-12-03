import mongoose from "mongoose";

const buildingSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Building name is required"],
      trim: true,
      unique: true,
    },
    code: {
      type: String,
      required: [true, "Building code is required (e.g., BLD-01)"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ["Academic", "Hostel", "Utility", "Administrative", "Research", "Dining"],
      default: "Academic",
    },
    address: {
      street: { type: String, default: "Main Campus" },
      city: { type: String, default: "Campus City" },
      postalCode: { type: String, default: "000000" },
      landmark: { type: String },
    },
    details: {
      totalFloors: { type: Number, default: 1, min: 1 },
      totalRooms: { type: Number, default: 0, min: 0 },
      occupancyCapacity: { type: Number, default: 0, min: 0 },
      builtUpAreaSqFt: { type: Number, default: 0 },
      commissionedYear: { type: Number, default: 2020 },
      inChargePerson: { type: String, default: "Estate Officer" },
    },
    efficiencyRating: {
      type: String,
      enum: ["A+", "A", "B+", "B", "C", "D"],
      default: "A",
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

// Virtual relationship to floors
buildingSchema.virtual("floors", {
  ref: "Floor",
  localField: "_id",
  foreignField: "building",
});

const Building = mongoose.model("Building", buildingSchema);
export default Building;
