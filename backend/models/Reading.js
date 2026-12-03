import mongoose from "mongoose";

const readingSchema = new mongoose.Schema(
  {
    meter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Meter",
      required: [true, "Meter reference is required"],
    },
    meterId: {
      type: String,
      required: [true, "Meter ID string is required"],
      uppercase: true,
      trim: true,
    },
    meterType: {
      type: String,
      enum: ["Electricity", "Water"],
      required: true,
    },
    readingValue: {
      type: Number,
      required: [true, "Current reading value is required"],
      min: [0, "Reading value cannot be negative"],
    },
    previousReading: {
      type: Number,
      default: 0,
      min: [0, "Previous reading cannot be negative"],
    },
    calculatedConsumption: {
      type: Number,
      required: [true, "Calculated consumption is required"],
      min: [0, "Calculated consumption cannot be negative"],
    },
    unitOfMeasurement: {
      type: String,
      required: true,
      default: "kWh",
    },
    dateTime: {
      type: Date,
      default: Date.now,
      required: [true, "Reading date and time is required"],
    },
    // Detailed telemetry parameters
    telemetry: {
      voltage: { type: Number }, // Volts
      current: { type: Number }, // Amperes
      powerFactor: { type: Number }, // 0 to 1
      flowRate: { type: Number }, // Liters/min
      pressure: { type: Number }, // bar
    },
    isSpike: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for high-performance time-series queries
readingSchema.index({ meter: 1, dateTime: -1 });
readingSchema.index({ meterId: 1, dateTime: -1 });
readingSchema.index({ dateTime: -1 });

const Reading = mongoose.model("Reading", readingSchema);
export default Reading;
