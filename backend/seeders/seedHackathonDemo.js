import mongoose from "mongoose";
import bcrypt from "bcryptjs";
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
import TariffConfig from "../models/TariffConfig.js";
import Notification from "../models/Notification.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("❌ MONGO_URI is missing in backend/.env!");
  process.exit(1);
}

const seedDatabase = async () => {
  try {
    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Atlas Connected Successfully.");

    // 1. CLEAR PREVIOUS DATA
    console.log("Clearing existing database collections...");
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
      TariffConfig.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    console.log("✅ Existing data cleared.");

    // 2. CREATE TARIFF CONFIGURATION
    console.log("Creating Institutional Tariff & Emission configuration...");
    await TariffConfig.create({
      name: "Smart Campus Standard Commercial Tariff",
      electricitySlabs: [
        { slabName: "Base Tier (0 - 10,000 kWh)", minUnits: 0, maxUnits: 10000, ratePerUnit: 6.5 },
        { slabName: "Commercial Peak Tier (10,001 - 50,000 kWh)", minUnits: 10001, maxUnits: 50000, ratePerUnit: 8.5 },
        { slabName: "High Demand Tier (50,001+ kWh)", minUnits: 50001, maxUnits: 9999999, ratePerUnit: 10.5 },
      ],
      electricityFixedCharge: 25000,
      electricityTaxPercentage: 9.0,
      waterRatePerKL: 35.0,
      waterSewerageChargePercent: 15.0,
      gridEmissionFactorKgPerKwh: 0.82,
      waterEmissionFactorKgPerKL: 0.35,
      dieselGeneratorKgPerLiter: 2.68,
    });

    // 3. CREATE BUILDINGS (3 REALISTIC HOSTELS + 1 ACADEMIC BLOCK)
    console.log("Creating 3 Hostels + 1 Academic Block...");
    const buildingsData = [
      {
        name: "Dr. A.P.J. Abdul Kalam Boys Hostel",
        code: "KHB-01",
        category: "Hostel",
        address: { street: "South Campus Hostel Zone", city: "Knowledge Park", postalCode: "201306" },
        details: { totalFloors: 4, totalRooms: 48, occupancyCapacity: 350, builtUpAreaSqFt: 45000, inChargePerson: "Prof. Rajesh Sharma (Warden)" },
        efficiencyRating: "A",
        status: "Active",
      },
      {
        name: "Kalpana Chawla Girls Hostel",
        code: "KCGH-02",
        category: "Hostel",
        address: { street: "East Campus Residential Avenue", city: "Knowledge Park", postalCode: "201306" },
        details: { totalFloors: 4, totalRooms: 40, occupancyCapacity: 280, builtUpAreaSqFt: 38000, inChargePerson: "Dr. Sunita Varma (Chief Warden)" },
        efficiencyRating: "A+",
        status: "Active",
      },
      {
        name: "Swami Vivekananda International Hostel",
        code: "SVIH-03",
        category: "Hostel",
        address: { street: "West Campus Scholar Block", city: "Knowledge Park", postalCode: "201306" },
        details: { totalFloors: 3, totalRooms: 36, occupancyCapacity: 210, builtUpAreaSqFt: 32000, inChargePerson: "Dr. Amit Mukherjee (Warden)" },
        efficiencyRating: "B+",
        status: "Active",
      },
      {
        name: "Aryabhata Academic Complex",
        code: "AAC-04",
        category: "Academic",
        address: { street: "Central Academic Spine", city: "Knowledge Park", postalCode: "201306" },
        details: { totalFloors: 5, totalRooms: 60, occupancyCapacity: 800, builtUpAreaSqFt: 75000, inChargePerson: "Dr. Vikram Seth (Dean Admin)" },
        efficiencyRating: "A",
        status: "Active",
      },
    ];

    const createdBuildings = await Building.insertMany(buildingsData);
    const kalamHostel = createdBuildings[0];
    const chawlaHostel = createdBuildings[1];
    const vivekanandaHostel = createdBuildings[2];
    const aryabhataAcademic = createdBuildings[3];

    // 4. CREATE USERS (ADMIN, FACILITY MANAGER, RESIDENTS)
    console.log("Creating Hackathon Demo Users...");
    const hashedPassword = await bcrypt.hash("password123", 10);

    const usersData = [
      {
        name: "Dr. Arvind Mehta",
        email: "admin@sparkwatch.io",
        password: hashedPassword,
        role: "Admin",
        department: "Campus Sustainability & Energy Directorate",
        phone: "+91 9876543210",
        status: "Active",
      },
      {
        name: "Rameshwar Kulkarni",
        email: "manager@sparkwatch.io",
        password: hashedPassword,
        role: "Facility Manager",
        department: "Estate & Electrical Maintenance Division",
        assignedBuilding: kalamHostel._id,
        assignedBuildings: [kalamHostel._id, aryabhataAcademic._id],
        phone: "+91 9876543211",
        status: "Active",
      },
      {
        name: "Suresh Nair",
        email: "suresh.manager@sparkwatch.io",
        password: hashedPassword,
        role: "Facility Manager",
        department: "Hostel Utilities & Water Management",
        assignedBuilding: chawlaHostel._id,
        assignedBuildings: [chawlaHostel._id, vivekanandaHostel._id],
        phone: "+91 9876543214",
        status: "Active",
      },
      {
        name: "Aakash Verma",
        email: "resident@sparkwatch.io",
        password: hashedPassword,
        role: "Resident",
        department: "Computer Science Dept (Kalam Hostel Room 204)",
        assignedBuilding: kalamHostel._id,
        assignedBuildings: [kalamHostel._id],
        phone: "+91 9876543212",
        status: "Active",
      },
      {
        name: "Pooja Hegde",
        email: "pooja.resident@sparkwatch.io",
        password: hashedPassword,
        role: "Resident",
        department: "Biotechnology Dept (Chawla Hostel Room 112)",
        assignedBuilding: chawlaHostel._id,
        assignedBuildings: [chawlaHostel._id],
        phone: "+91 9876543213",
        status: "Active",
      },
      {
        name: "Rohan Sharma",
        email: "rohan.resident@sparkwatch.io",
        password: hashedPassword,
        role: "Resident",
        department: "Mechanical Engineering (Vivekananda Hostel Room 105)",
        assignedBuilding: vivekanandaHostel._id,
        assignedBuildings: [vivekanandaHostel._id],
        phone: "+91 9876543215",
        status: "Active",
      },
    ];

    const createdUsers = await User.insertMany(usersData);
    const adminUser = createdUsers[0];
    const managerUser = createdUsers[1];
    const residentUser = createdUsers[3];
    console.log(`✅ Created ${createdUsers.length} users (Password: password123).`);

    // 5. CREATE FLOORS & ROOMS FOR HOSTELS
    console.log("Creating Floors & Rooms for Hostels...");
    const createdFloors = [];
    for (const bld of createdBuildings) {
      for (let f = 1; f <= bld.details.totalFloors; f++) {
        const floor = await Floor.create({
          building: bld._id,
          floorNumber: f,
          floorName: `Floor ${f} - ${bld.name.split(" ")[0]} Wing`,
          description: `Residential & Lab Wing Level ${f}`,
          totalRooms: 2,
        });
        createdFloors.push(floor);

        // Add 2 rooms per floor
        for (let r = 1; r <= 2; r++) {
          const roomNumber = `${f}0${r}`;
          await Room.create({
            building: bld._id,
            floor: floor._id,
            roomNumber,
            roomType: bld.category === "Hostel" ? "Dormitory" : "Laboratory",
            capacity: bld.category === "Hostel" ? 3 : 30,
            connectedMeters: [],
            acUnits: 1,
            waterFixtures: 2,
          });
        }
      }
    }

    // 6. CREATE ELECTRICITY & WATER METERS
    console.log("Creating Electricity & Water Smart Meters...");
    const metersData = [
      // Kalam Hostel
      {
        meterId: "EM-KHB-101",
        name: "Kalam Hostel Main Feeder",
        meterType: "Electricity",
        building: kalamHostel._id,
        floor: createdFloors[0]._id,
        unitOfMeasurement: "kWh",
        thresholdLimit: 400,
        model: "Schneider Electric IEM3255 Modbus",
        communicationProtocol: "Modbus",
        status: "Active",
        lastReading: { value: 85000, timestamp: new Date() },
      },
      {
        meterId: "WM-KHB-201",
        name: "Kalam Hostel Overhead Tank Inflow",
        meterType: "Water",
        building: kalamHostel._id,
        floor: createdFloors[0]._id,
        unitOfMeasurement: "Liters",
        thresholdLimit: 4500,
        model: "TUF-2000M Ultrasonic Flow Meter",
        communicationProtocol: "Pulse",
        status: "Active",
        lastReading: { value: 310000, timestamp: new Date() },
      },
      // Kalpana Chawla Hostel
      {
        meterId: "EM-KCGH-102",
        name: "Chawla Hostel Main Distribution Board",
        meterType: "Electricity",
        building: chawlaHostel._id,
        floor: createdFloors[4]._id,
        unitOfMeasurement: "kWh",
        thresholdLimit: 350,
        model: "Siemens PAC3200 Digital Meter",
        communicationProtocol: "Modbus",
        status: "Active",
        lastReading: { value: 72000, timestamp: new Date() },
      },
      {
        meterId: "WM-KCGH-202",
        name: "Chawla Hostel Sump Flow Meter",
        meterType: "Water",
        building: chawlaHostel._id,
        floor: createdFloors[4]._id,
        unitOfMeasurement: "Liters",
        thresholdLimit: 3800,
        model: "Siemens MAG 5100W Electromagnetic",
        communicationProtocol: "Modbus",
        status: "Active",
        lastReading: { value: 245000, timestamp: new Date() },
      },
      // Vivekananda Hostel
      {
        meterId: "EM-SVIH-103",
        name: "Vivekananda Hostel Power Meter",
        meterType: "Electricity",
        building: vivekanandaHostel._id,
        floor: createdFloors[8]._id,
        unitOfMeasurement: "kWh",
        thresholdLimit: 320,
        model: "L&T EM5140 Multifunction Meter",
        communicationProtocol: "Modbus",
        status: "Active",
        lastReading: { value: 61000, timestamp: new Date() },
      },
      {
        meterId: "WM-SVIH-203",
        name: "Vivekananda Reservoir Meter",
        meterType: "Water",
        building: vivekanandaHostel._id,
        floor: createdFloors[8]._id,
        unitOfMeasurement: "Liters",
        thresholdLimit: 3200,
        model: "Kent Ultrasonic Commercial Flow",
        communicationProtocol: "Pulse",
        status: "Active",
        lastReading: { value: 198000, timestamp: new Date() },
      },
      // Aryabhata Academic Complex
      {
        meterId: "EM-AAC-104",
        name: "Aryabhata Academic Complex Grid Feeder",
        meterType: "Electricity",
        building: aryabhataAcademic._id,
        floor: createdFloors[11]._id,
        unitOfMeasurement: "kWh",
        thresholdLimit: 600,
        model: "ABB M4M 30 Network Analyzer",
        communicationProtocol: "Modbus",
        status: "Active",
        lastReading: { value: 142000, timestamp: new Date() },
      },
      {
        meterId: "WM-AAC-204",
        name: "Aryabhata Chilled Water & Plumbing Line",
        meterType: "Water",
        building: aryabhataAcademic._id,
        floor: createdFloors[11]._id,
        unitOfMeasurement: "Liters",
        thresholdLimit: 5000,
        model: "Danfoss MAG3100 Flow Sensor",
        communicationProtocol: "Modbus",
        status: "Active",
        lastReading: { value: 412000, timestamp: new Date() },
      },
    ];

    const createdMeters = await Meter.insertMany(metersData);
    console.log(`✅ Created ${createdMeters.length} smart meters.`);

    // 7. GENERATE 30-DAY REALISTIC HISTORICAL READINGS
    console.log("Generating 30 days of realistic time-series consumption readings...");
    const readingsToInsert = [];
    const alertsToInsert = [];
    const now = new Date();

    for (const meter of createdMeters) {
      const isElec = meter.meterType === "Electricity";
      let runningVal = meter.lastReading.value - (isElec ? 7200 : 75000); // 30 days ago base

      for (let dayOffset = 30; dayOffset >= 0; dayOffset--) {
        const date = new Date(now.getTime() - dayOffset * 24 * 60 * 60 * 1000);
        const dayOfWeek = date.getDay(); // 0 is Sun, 6 is Sat
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

        // Daily consumption profile:
        // Weekdays: Normal load
        // Weekends: Academic drops -35%, Hostels stay normal or slightly higher
        let baseConsumption = 0;
        if (isElec) {
          if (meter.building.toString() === aryabhataAcademic._id.toString()) {
            baseConsumption = isWeekend ? 210 : 490;
          } else {
            baseConsumption = isWeekend ? 260 : 230; // Hostel weekend load
          }
        } else {
          baseConsumption = isWeekend ? 3400 : 2800; // Hostel water higher on weekends
        }

        // Add natural Gaussian jitter (±10%)
        const jitter = (Math.random() * 0.2 - 0.1) * baseConsumption;
        let delta = Math.round(baseConsumption + jitter);

        // INJECT REALISTIC ANOMALIES on specific historical days:
        let isSpike = false;
        let anomalyReason = "";

        // Day 12: Kalam Hostel Water Leakage (Continuous pipe joint rupture)
        if (dayOffset === 12 && meter.meterId === "WM-KHB-201") {
          delta = 6200; // Threshold is 4500
          isSpike = true;
          anomalyReason = "Rule: Suspected Continuous Water Leakage. Overnight flow exceeded threshold limit of 4500 Liters by 37%.";
        }

        // Day 8: Aryabhata HVAC Compressor Surge
        if (dayOffset === 8 && meter.meterId === "EM-AAC-104") {
          delta = 890; // Threshold is 600
          isSpike = true;
          anomalyReason = "Rule: Peak Power Surge. Academic central chillers started simultaneously exceeding 600 kWh limit by 48%.";
        }

        // Day 3: Chawla Hostel Night-Time Geyser Overload
        if (dayOffset === 3 && meter.meterId === "EM-KCGH-102") {
          delta = 520; // Threshold is 350
          isSpike = true;
          anomalyReason = "Rule: Unusual Night-Time Electricity Usage. Off-peak power spike detected (11 PM - 5 AM).";
        }

        const prev = runningVal;
        runningVal += delta;

        readingsToInsert.push({
          meter: meter._id,
          meterId: meter.meterId,
          meterType: meter.meterType,
          readingValue: runningVal,
          previousReading: prev,
          calculatedConsumption: delta,
          unitOfMeasurement: meter.unitOfMeasurement,
          dateTime: date,
          telemetry: {
            simulated: false,
            voltage: isElec ? +(230 + Math.random() * 6).toFixed(1) : undefined,
            powerFactor: isElec ? +(0.93 + Math.random() * 0.05).toFixed(2) : undefined,
            flowRate: !isElec ? +(110 + Math.random() * 30).toFixed(1) : undefined,
          },
          isSpike,
        });

        // If anomaly occurred, record realistic Alert document
        if (isSpike) {
          alertsToInsert.push({
            title: isElec ? `Surge Alert: ${meter.name}` : `Leakage Alert: ${meter.name}`,
            message: `Recorded ${delta} ${meter.unitOfMeasurement} on ${meter.meterId}. Reason: ${anomalyReason}`,
            alertType: delta > meter.thresholdLimit * 1.3 ? "Critical" : "Warning",
            category: isElec ? "Surge" : "Leakage",
            meter: meter._id,
            building: meter.building,
            locationText: `${meter.name} (${meter.meterId})`,
            thresholdLimit: meter.thresholdLimit,
            actualValue: delta,
            status: dayOffset > 5 ? "Resolved" : "Unresolved",
            resolvedAt: dayOffset > 5 ? new Date(date.getTime() + 4 * 60 * 60 * 1000) : null,
            createdAt: date,
          });
        }
      }

      // Update final meter reading
      meter.lastReading = { value: runningVal, timestamp: now };
      await meter.save();
    }

    await Reading.insertMany(readingsToInsert);
    console.log(`✅ Seeded ${readingsToInsert.length} historical readings.`);

    if (alertsToInsert.length > 0) {
      await Alert.insertMany(alertsToInsert);
      console.log(`✅ Seeded ${alertsToInsert.length} historical and active alerts with explainable reasons.`);
    }

    // 8. CREATE SAVING TARGETS
    console.log("Creating Saving Targets...");
    const targetsData = [
      {
        title: "Inter-Hostel Q4 Energy Conservation",
        category: "Electricity",
        targetReductionPercentage: 15,
        currentProgressPercentage: 12.4,
        deadline: new Date(now.getFullYear(), now.getMonth() + 1, 0),
        estimatedFinancialSaving: "₹1,85,000",
        status: "On Track",
        building: kalamHostel._id,
        createdBy: adminUser._id,
      },
      {
        title: "Campus Overhead Water Leakage Zero-Loss Challenge",
        category: "Water",
        targetReductionPercentage: 20,
        currentProgressPercentage: 18.2,
        deadline: new Date(now.getFullYear(), now.getMonth() + 1, 15),
        estimatedFinancialSaving: "₹72,000",
        status: "Completed",
        building: chawlaHostel._id,
        createdBy: adminUser._id,
      },
      {
        title: "Academic Complex Off-Peak HVAC Curtailment",
        category: "Electricity",
        targetReductionPercentage: 10,
        currentProgressPercentage: 6.8,
        deadline: new Date(now.getFullYear(), now.getMonth() + 2, 0),
        estimatedFinancialSaving: "₹2,40,000",
        status: "Needs Push",
        building: aryabhataAcademic._id,
        createdBy: adminUser._id,
      },
    ];

    await SavingTarget.insertMany(targetsData);
    console.log("✅ Seeded saving targets.");

    // 9. CREATE ECO-CHALLENGES
    console.log("Creating Eco-Challenges & Competitions...");
    const challengeData = {
      title: "Green Campus Inter-Hostel Sustainability Cup 2026",
      description: "Monthly conservation competition between Kalam, Chawla and Vivekananda Hostels. Rankings calculated based on verified meter consumption drop.",
      badgeName: "Eco Shield 🏆",
      pointsReward: 500,
      targetType: "Hostel",
      participatingBuildings: [kalamHostel._id, chawlaHostel._id, vivekanandaHostel._id],
      leaderboardScores: [
        { building: chawlaHostel._id, score: 96, reductionAchieved: "16.4%", rank: 1 },
        { building: kalamHostel._id, score: 88, reductionAchieved: "12.2%", rank: 2 },
        { building: vivekanandaHostel._id, score: 81, reductionAchieved: "7.8%", rank: 3 },
      ],
      startDate: new Date(now.getFullYear(), now.getMonth(), 1),
      endDate: new Date(now.getFullYear(), now.getMonth() + 1, 0),
      isActive: true,
    };

    await EcoChallenge.create(challengeData);
    console.log("✅ Seeded Eco-Challenge tournament.");

    // 10. CREATE NOTIFICATIONS FOR USERS
    await Notification.insertMany([
      {
        recipient: adminUser._id,
        title: "Night-Time Power Spike Detected",
        message: "EM-KCGH-102 (Chawla Hostel) exceeded its 350 kWh threshold with 520 kWh usage.",
        type: "Alert",
        relatedEntity: { entityType: "Building", entityId: chawlaHostel._id },
        isRead: false,
      },
      {
        recipient: adminUser._id,
        title: "Campus Water Zero-Loss Milestone Reached",
        message: "Kalpana Chawla Girls Hostel achieved 18.2% water saving toward its 20% target.",
        type: "TargetMilestone",
        relatedEntity: { entityType: "Building", entityId: chawlaHostel._id },
        isRead: false,
      },
      {
        recipient: managerUser._id,
        title: "Kalam Hostel Energy Target Update",
        message: "Inter-Hostel Q4 Energy Conservation is On Track at 12.4% reduction.",
        type: "TargetMilestone",
        relatedEntity: { entityType: "Building", entityId: kalamHostel._id },
        isRead: false,
      },
      {
        recipient: residentUser._id,
        title: "Inter-Hostel Sustainability Cup Live",
        message: "Kalam Hostel is currently #2 on the campus leaderboard. Save energy to take #1!",
        type: "LeaderboardUpdate",
        relatedEntity: { entityType: "Building", entityId: kalamHostel._id },
        isRead: false,
      },
    ]);
    console.log("✅ Seeded user notifications.");

    console.log("=================================================");
    console.log("🎉 HACKATHON DEMO DATABASE POPULATION COMPLETE! 🎉");
    console.log("=================================================");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  }
};

seedDatabase();
