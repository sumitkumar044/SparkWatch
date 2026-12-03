import mongoose from "mongoose";

const meterSchema = new mongoose.Schema(
  {
    meterId: {
      type: String,
      required: [true, "Meter ID is required (e.g., EM-101 or WM-201)"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Meter name is required"],
      trim: true,
    },
    meterType: {
      type: String,
      required: [true, "Meter type is required"],
      enum: {
        values: ["Electricity", "Water"],
        message: "Meter type must be either Electricity or Water",
      },
    },
    building: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Building",
      required: [true, "Meter must belong to a building"],
    },
    floor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Floor",
      default: null,
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      default: null, // Room is optional as requested
    },
    unitOfMeasurement: {
      type: String,
      required: [true, "Unit of measurement is required"],
      default: function () {
        return this.meterType === "Electricity" ? "kWh" : "Liters";
      },
    },
    thresholdLimit: {
      type: Number,
      required: [true, "Threshold limit is required"],
      default: function () {
        return this.meterType === "Electricity" ? 500 : 5000;
      },
      min: [0, "Threshold limit cannot be negative"],
    },
    status: {
      type: String,
      enum: ["Active", "Offline", "Faulty", "Maintenance"],
      default: "Active",
    },
    model: {
      type: String,
      trim: true,
      default: "Smart Modbus Sensor",
    },
    communicationProtocol: {
      type: String,
      enum: ["Modbus", "MQTT", "LoRaWAN", "Pulse", "HTTP"],
      default: "MQTT",
    },
    lastReading: {
      value: { type: Number, default: 0 },
      timestamp: { type: Date, default: Date.now },
    },
  },
  {
    timestamps: true,
  }
);

const Meter = mongoose.model("Meter", meterSchema);
export default Meter;
