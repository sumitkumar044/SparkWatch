import mongoose from "mongoose";

const tariffConfigSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: "Institutional Campus Default",
      trim: true,
    },
    // Electricity Tariff Configuration (INR per kWh)
    electricitySlabs: [
      {
        slabName: { type: String, default: "Base Tier" },
        minUnits: { type: Number, default: 0 },
        maxUnits: { type: Number, default: 10000 },
        ratePerUnit: { type: Number, default: 6.5 },
      },
      {
        slabName: { type: String, default: "Commercial Peak Tier" },
        minUnits: { type: Number, default: 10001 },
        maxUnits: { type: Number, default: 50000 },
        ratePerUnit: { type: Number, default: 8.5 },
      },
      {
        slabName: { type: String, default: "High Demand Tier" },
        minUnits: { type: Number, default: 50001 },
        maxUnits: { type: Number, default: 9999999 },
        ratePerUnit: { type: Number, default: 10.5 },
      },
    ],
    electricityFixedCharge: {
      type: Number,
      default: 25000, // Monthly fixed demand charge in INR
    },
    electricityTaxPercentage: {
      type: Number,
      default: 9.0, // 9% duty / GST
    },
    // Water Tariff Configuration (INR per kL)
    waterRatePerKL: {
      type: Number,
      default: 35.0, // ₹35 per 1,000 Liters (1 kL)
    },
    waterSewerageChargePercent: {
      type: Number,
      default: 15.0, // 15% sewerage surcharge
    },
    // Carbon Footprint Emission Factors (Configurable)
    gridEmissionFactorKgPerKwh: {
      type: Number,
      default: 0.82, // Standard CEA India grid average: 0.82 kg CO2 / kWh
    },
    waterEmissionFactorKgPerKL: {
      type: Number,
      default: 0.35, // Pumping & treatment energy: 0.35 kg CO2 / kL
    },
    dieselGeneratorKgPerLiter: {
      type: Number,
      default: 2.68, // 2.68 kg CO2 / L diesel
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const TariffConfig = mongoose.model("TariffConfig", tariffConfigSchema);
export default TariffConfig;
