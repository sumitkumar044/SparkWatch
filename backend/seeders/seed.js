import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import Building from "../models/Building.js";
import Floor from "../models/Floor.js";
import Room from "../models/Room.js";
import Meter from "../models/Meter.js";
import Reading from "../models/Reading.js";
import Alert from "../models/Alert.js";
import SavingTarget from "../models/SavingTarget.js";
import EcoChallenge from "../models/EcoChallenge.js";
import Notification from "../models/Notification.js";

dotenv.config();

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI?.trim();

    if (!mongoUri) {
      console.error("SEED_ERROR: MONGO_URI is missing or empty in .env. Please provide a valid MongoDB Atlas connection string.");
      process.exit(1);
    }

    console.log("Connecting to MongoDB...");
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log("Connected to MongoDB successfully for Seeding.");

    // Safe and repeatable: Clear existing collections before seeding to prevent duplicate keys
    await Promise.all([
      User.deleteMany({}),
      Building.deleteMany({}),
      Floor.deleteMany({}),
      Room.deleteMany({}),
      Meter.deleteMany({}),
      Reading.deleteMany({}),
      Alert.deleteMany({}),
      SavingTarget.deleteMany({}),
      EcoChallenge.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    console.log("Cleared old database records safely.");

    // 1. Seed Users (Admin, Facility Manager, Resident)
    const adminUser = await User.create({
      name: "Ananya Deshmukh",
      email: "admin@sparkwatch.io",
      password: "password123",
      role: "Admin",
      department: "Sustainability Directorate",
      phone: "+91 9876543210",
    });

    const managerUser = await User.create({
      name: "Rohan Kapoor",
      email: "manager@sparkwatch.io",
      password: "password123",
      role: "Facility Manager",
      department: "Estate & Operations",
      phone: "+91 9876543211",
    });

    const residentUser = await User.create({
      name: "Aakash Verma",
      email: "resident@sparkwatch.io",
      password: "password123",
      role: "Resident",
      department: "Computer Science Dept",
      phone: "+91 9876543212",
    });

    // 2. Seed Buildings
    const aryabhata = await Building.create({
      name: "Aryabhata Academic Block",
      code: "BLD-01",
      category: "Academic",
      address: { street: "North Campus Ring Rd", city: "Campus City", postalCode: "560001" },
      details: { totalFloors: 5, totalRooms: 48, occupancyCapacity: 950, builtUpAreaSqFt: 65000, inChargePerson: "Dr. K. Sharma" },
      efficiencyRating: "A+",
      status: "Active",
    });

    const kalamHostel = await Building.create({
      name: "Dr. A.P.J. Abdul Kalam Hostel",
      code: "HST-01",
      category: "Hostel",
      address: { street: "East Hostel Enclave", city: "Campus City", postalCode: "560001" },
      details: { totalFloors: 6, totalRooms: 180, occupancyCapacity: 520, builtUpAreaSqFt: 92000, inChargePerson: "Chief Warden Rajesh Rao" },
      efficiencyRating: "B",
      status: "Active",
    });

    // 3. Seed Floors
    const floor0 = await Floor.create({
      floorNumber: 0,
      floorName: "Ground Floor",
      building: aryabhata._id,
      totalRooms: 10,
    });

    const floor1 = await Floor.create({
      floorNumber: 1,
      floorName: "Floor 1",
      building: aryabhata._id,
      totalRooms: 12,
    });

    const hostelFloor2 = await Floor.create({
      floorNumber: 2,
      floorName: "Floor 2 - Wing B",
      building: kalamHostel._id,
      totalRooms: 30,
    });

    // 4. Seed Rooms
    const labG04 = await Room.create({
      roomNumber: "Lab G-04 (Robotics)",
      roomType: "Laboratory",
      floor: floor0._id,
      building: aryabhata._id,
      capacity: 45,
      acUnits: 4,
    });

    const dorm214 = await Room.create({
      roomNumber: "Room 214",
      roomType: "Dormitory",
      floor: hostelFloor2._id,
      building: kalamHostel._id,
      capacity: 4,
      acUnits: 0,
    });

    // 5. Seed Meters
    const em101 = await Meter.create({
      meterId: "EM-101",
      name: "Aryabhata Main Feeder",
      meterType: "Electricity",
      building: aryabhata._id,
      floor: floor0._id,
      room: labG04._id,
      unitOfMeasurement: "kWh",
      thresholdLimit: 400,
      model: "Schneider IEM3255",
      communicationProtocol: "Modbus",
      lastReading: { value: 84320, timestamp: new Date() },
    });

    const wm201 = await Meter.create({
      meterId: "WM-201",
      name: "Hostel OH Tank Main Inflow",
      meterType: "Water",
      building: kalamHostel._id,
      floor: hostelFloor2._id,
      unitOfMeasurement: "Liters",
      thresholdLimit: 4500,
      model: "Ultrasonic Flow TUF-2000",
      communicationProtocol: "Pulse",
      lastReading: { value: 428900, timestamp: new Date() },
    });

    // 6. Seed Readings
    await Reading.create({
      meter: em101._id,
      meterId: "EM-101",
      meterType: "Electricity",
      readingValue: 84320,
      previousReading: 83950,
      calculatedConsumption: 370,
      unitOfMeasurement: "kWh",
      telemetry: { voltage: 415, current: 62, powerFactor: 0.96 },
      isSpike: false,
    });

    await Reading.create({
      meter: wm201._id,
      meterId: "WM-201",
      meterType: "Water",
      readingValue: 428900,
      previousReading: 424100,
      calculatedConsumption: 4800,
      unitOfMeasurement: "Liters",
      telemetry: { flowRate: 180, pressure: 3.2 },
      isSpike: true, // breaches threshold 4500
    });

    // 7. Seed Alert
    await Alert.create({
      title: "Water overflow / surge on Hostel OH Tank",
      message: "Flow of 4,800 Liters exceeded threshold 4,500 L on WM-201.",
      alertType: "Warning",
      category: "Water",
      meter: wm201._id,
      building: kalamHostel._id,
      thresholdLimit: 4500,
      actualValue: 4800,
      status: "Unresolved",
    });

    // 8. Seed Saving Target
    await SavingTarget.create({
      title: "Campus Net-Zero Electricity Goal",
      category: "Electricity",
      targetReductionPercentage: 20,
      currentProgressPercentage: 14.5,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      estimatedFinancialSaving: "₹5,20,000",
      status: "On Track",
      createdBy: adminUser._id,
    });

    // 9. Seed Eco Challenge
    await EcoChallenge.create({
      title: "Inter-Hostel Energy Thrift Cup 2026",
      description: "Compete across hostel wings to drop standby vampire load.",
      badgeName: "Eco Champion 🏆",
      pointsReward: 500,
      participatingBuildings: [kalamHostel._id],
      endDate: new Date(Date.now() + 60 * 24 * 60 * 1000),
      isActive: true,
    });

    // 10. Seed Notification
    await Notification.create({
      recipient: adminUser._id,
      title: "System Seeding Completed",
      message: "Spark Watch initial campus telemetry models have been initialized.",
      type: "System",
    });

    console.log("SEED_SUCCESS: Seeded all 10 MongoDB collections with realistic campus data!");
    process.exit(0);
  } catch (error) {
    console.error("SEED_ERROR:", error.message);
    process.exit(1);
  }
};

seedData();
