import mongoose from "mongoose";

const savingTargetSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Target title is required"],
      trim: true,
    },
    category: {
      type: String,
      enum: ["Electricity", "Water", "Energy Efficiency", "Carbon Reduction"],
      required: true,
    },
    targetReductionPercentage: {
      type: Number,
      required: [true, "Target reduction percentage is required"],
      min: [1, "Target reduction must be at least 1%"],
      max: [100, "Target reduction cannot exceed 100%"],
    },
    currentProgressPercentage: {
      type: Number,
      default: 0,
      min: 0,
    },
    baselineValue: {
      type: Number,
      default: 0,
    },
    targetValue: {
      type: Number,
      default: 0,
    },
    unit: {
      type: String,
      default: "kWh",
    },
    building: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Building",
      default: null, // null means campus-wide target
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    deadline: {
      type: Date,
      required: [true, "Target deadline is required"],
    },
    estimatedFinancialSaving: {
      type: String,
      default: "₹0",
    },
    status: {
      type: String,
      enum: ["On Track", "Almost Done", "Completed", "Needs Push", "At Risk"],
      default: "On Track",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

const SavingTarget = mongoose.model("SavingTarget", savingTargetSchema);
export default SavingTarget;
