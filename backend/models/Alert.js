import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Alert title is required"],
      trim: true,
    },
    message: {
      type: String,
      required: [true, "Alert message is required"],
      trim: true,
    },
    alertType: {
      type: String,
      enum: ["Critical", "Warning", "Info"],
      default: "Warning",
    },
    category: {
      type: String,
      enum: ["Electricity", "Water", "Meter Offline", "Saving Milestone", "Leakage", "Surge", "Excess Flow"],
      required: true,
    },
    meter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Meter",
      default: null,
    },
    building: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Building",
      default: null,
    },
    locationText: {
      type: String,
      trim: true,
    },
    thresholdLimit: {
      type: Number,
    },
    actualValue: {
      type: Number,
    },
    status: {
      type: String,
      enum: ["Unresolved", "Investigating", "Resolved", "Acknowledged"],
      default: "Unresolved",
    },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

alertSchema.index({ status: 1, createdAt: -1 });

const Alert = mongoose.model("Alert", alertSchema);
export default Alert;
