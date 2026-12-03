// src/data/mockData.js

export const statsOverview = {
  totalElectricity: { value: 142580, unit: "kWh", change: -5.4, period: "vs last month" },
  totalWater: { value: 894200, unit: "Liters", change: -8.1, period: "vs last month" },
  totalBuildings: { value: 12, active: 12, label: "Campus & Hostels" },
  totalMeters: { value: 184, online: 178, offline: 6 },
  activeAlerts: { count: 5, critical: 2, warning: 3 },
  monthlySaving: { target: 15, current: 11.8, estimatedSavings: "₹2,45,000" },
  carbonOffset: { current: 116.8, unit: "tonnes CO2e", reduction: 14.2 }
};

export const electricityChartData = {
  labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  datasets: [
    {
      label: "Actual Usage (kWh)",
      data: [4200, 4800, 4500, 5100, 4900, 3100, 2900],
      borderColor: "#16a34a",
      backgroundColor: "rgba(22, 163, 74, 0.15)",
      fill: true,
      tension: 0.35,
    },
    {
      label: "Baseline / Target",
      data: [4500, 4500, 4500, 4500, 4500, 3200, 3000],
      borderColor: "#94a3b8",
      borderDash: [5, 5],
      fill: false,
      tension: 0,
    }
  ]
};

export const waterChartData = {
  labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  datasets: [
    {
      label: "Water Intake (kL)",
      data: [120, 135, 128, 142, 130, 95, 88],
      borderColor: "#0284c7",
      backgroundColor: "rgba(2, 132, 199, 0.15)",
      fill: true,
      tension: 0.35,
    }
  ]
};

export const buildingComparisonData = {
  labels: ["Aryabhata Block", "Kalam Hostel", "Ramanujan Hall", "Sarabhai Block", "Tagore Hostel", "Admin Block"],
  datasets: [
    {
      label: "Electricity (kWh)",
      data: [34000, 28500, 24000, 21500, 19800, 14780],
      backgroundColor: "#16a34a",
      borderRadius: 6,
    },
    {
      label: "Water (kL x 100)",
      data: [19000, 32000, 27000, 16000, 24000, 8500],
      backgroundColor: "#0284c7",
      borderRadius: 6,
    }
  ]
};

export const recentAlerts = [
  {
    id: "ALT-1082",
    type: "critical",
    category: "Electricity",
    title: "Surge detected in Kalam Hostel - Floor 3",
    description: "Consumption exceeded threshold by 68% between 02:00 and 04:00 AM.",
    time: "12 mins ago",
    location: "Kalam Hostel > Floor 3 > Common Hall",
    status: "Unresolved"
  },
  {
    id: "ALT-1081",
    type: "warning",
    category: "Water",
    title: "Continuous flow leak suspected",
    description: "Flow rate > 12 L/min sustained for 4 hours with no active occupants logged.",
    time: "48 mins ago",
    location: "Ramanujan Hall > Ground Floor Washrooms",
    status: "Investigating"
  },
  {
    id: "ALT-1080",
    type: "warning",
    category: "Meter Offline",
    title: "Gateway heartbeat missing",
    description: "Sub-meter EM-402 lost Wi-Fi link. Last payload received 2 hours ago.",
    time: "2 hours ago",
    location: "Sarabhai Block > Server Room Substation",
    status: "Unresolved"
  },
  {
    id: "ALT-1079",
    type: "info",
    category: "Saving Milestone",
    title: "Aryabhata Block beat energy goal",
    description: "Electricity consumption dropped 12% below monthly baseline.",
    time: "5 hours ago",
    location: "Aryabhata Academic Block",
    status: "Resolved"
  }
];

export const mockBuildings = [
  {
    id: "bld-1",
    name: "Aryabhata Academic Block",
    type: "Academic & Labs",
    floors: 5,
    rooms: 48,
    occupancy: 950,
    electricityToday: "1,240 kWh",
    waterToday: "4,500 L",
    efficiencyRating: "A+",
    status: "Active",
    head: "Dr. K. Sharma"
  },
  {
    id: "bld-2",
    name: "Dr. A.P.J. Abdul Kalam Hostel",
    type: "Boys Hostel",
    floors: 6,
    rooms: 180,
    occupancy: 520,
    electricityToday: "1,890 kWh",
    waterToday: "18,200 L",
    efficiencyRating: "B",
    status: "Active",
    head: "Chief Warden Rajesh Rao"
  },
  {
    id: "bld-3",
    name: "Kalpana Chawla Girls Hostel",
    type: "Girls Hostel",
    floors: 5,
    rooms: 150,
    occupancy: 440,
    electricityToday: "1,420 kWh",
    waterToday: "15,800 L",
    efficiencyRating: "A",
    status: "Active",
    head: "Warden Anita Sen"
  },
  {
    id: "bld-4",
    name: "Vikram Sarabhai Innovation Wing",
    type: "Research & Incubation",
    floors: 4,
    rooms: 32,
    occupancy: 280,
    electricityToday: "980 kWh",
    waterToday: "3,200 L",
    efficiencyRating: "A",
    status: "Active",
    head: "Prof. S. Nambiar"
  },
  {
    id: "bld-5",
    name: "Central Dining & Mess Facility",
    type: "Utility & Kitchen",
    floors: 2,
    rooms: 12,
    occupancy: 1200,
    electricityToday: "2,100 kWh",
    waterToday: "28,500 L",
    efficiencyRating: "B-",
    status: "Active",
    head: "Estate Officer Verma"
  },
  {
    id: "bld-6",
    name: "Main Administrative Tower",
    type: "Office & Admin",
    floors: 4,
    rooms: 40,
    occupancy: 180,
    electricityToday: "640 kWh",
    waterToday: "2,400 L",
    efficiencyRating: "A+",
    status: "Active",
    head: "Registrar Office"
  }
];

export const mockFloorsAndRooms = [
  { id: "rm-101", building: "Aryabhata Academic Block", floor: "Ground Floor", room: "Robotics Lab G-04", capacity: 45, currentLoadKw: 6.4, waterTapState: "Normal", acUnits: 4, meterId: "EM-101" },
  { id: "rm-102", building: "Aryabhata Academic Block", floor: "Floor 1", room: "Lecture Theatre 101", capacity: 120, currentLoadKw: 3.2, waterTapState: "Normal", acUnits: 6, meterId: "EM-102" },
  { id: "rm-103", building: "Kalam Hostel", floor: "Floor 2", room: "Wing B - Dorm 214", capacity: 4, currentLoadKw: 1.1, waterTapState: "Normal", acUnits: 0, meterId: "EM-214" },
  { id: "rm-104", building: "Kalam Hostel", floor: "Floor 3", room: "Recreation & TV Lounge", capacity: 30, currentLoadKw: 5.8, waterTapState: "Normal", acUnits: 2, meterId: "EM-305" },
  { id: "rm-105", building: "Kalpana Chawla Hostel", floor: "Floor 1", room: "Study Library", capacity: 50, currentLoadKw: 2.1, waterTapState: "Normal", acUnits: 3, meterId: "EM-412" },
  { id: "rm-106", building: "Central Dining", floor: "Ground Floor", room: "Commercial Cold Storage", capacity: 10, currentLoadKw: 12.8, waterTapState: "High Flow", acUnits: 4, meterId: "EM-501" }
];

export const mockMeters = [
  { id: "EM-101", name: "Aryabhata Main Feeder", type: "Electricity", model: "Schneider IEM3255", protocol: "Modbus/RS485", building: "Aryabhata Block", currentReading: "84,320 kWh", status: "Online", lastSync: "2 mins ago" },
  { id: "EM-102", name: "Kalam Hostel Incomer-1", type: "Electricity", model: "Secure Elite 440", protocol: "MQTT", building: "Kalam Hostel", currentReading: "63,110 kWh", status: "Online", lastSync: "1 min ago" },
  { id: "WM-201", name: "Main Borewell Pump 1", type: "Water", model: "Ultrasonic Flow TUF-2000", protocol: "Pulse", building: "Central Utility", currentReading: "428,900 L", status: "Online", lastSync: "Just now" },
  { id: "WM-202", name: "Hostel Overhead Tank Inflow", type: "Water", model: "Electromagnetic MagFlow 5100", protocol: "Modbus", building: "Kalam Hostel", currentReading: "194,520 L", status: "Online", lastSync: "3 mins ago" },
  { id: "EM-402", name: "Sarabhai Server Room Sub", type: "Electricity", model: "Schneider EM6400NG", protocol: "MQTT", building: "Sarabhai Block", currentReading: "31,840 kWh", status: "Offline", lastSync: "2 hours ago" },
  { id: "WM-205", name: "Mess Dishwashing Supply", type: "Water", model: "Turbine Flow Pro 40", protocol: "LoRaWAN", building: "Central Dining", currentReading: "89,120 L", status: "Online", lastSync: "5 mins ago" }
];

export const mockReadings = [
  { id: "RD-9821", timestamp: "2026-11-29 16:15:00", meterId: "EM-101", meterName: "Aryabhata Feeder", parameter: "Active Energy", value: "84320.4", unit: "kWh", voltage: "415 V", current: "62 A", powerFactor: "0.96" },
  { id: "RD-9820", timestamp: "2026-11-29 16:14:45", meterId: "WM-201", meterName: "Borewell Pump 1", parameter: "Totalized Flow", value: "428900", unit: "Liters", flowRate: "180 L/min", pressure: "3.2 bar", powerFactor: "N/A" },
  { id: "RD-9819", timestamp: "2026-11-29 16:14:00", meterId: "EM-102", meterName: "Kalam Incomer-1", parameter: "Active Energy", value: "63110.1", unit: "kWh", voltage: "412 V", current: "84 A", powerFactor: "0.93" },
  { id: "RD-9818", timestamp: "2026-11-29 16:13:30", meterId: "WM-202", meterName: "Hostel OH Tank", parameter: "Instant Flow", value: "194520", unit: "Liters", flowRate: "74 L/min", pressure: "2.4 bar", powerFactor: "N/A" },
  { id: "RD-9817", timestamp: "2026-11-29 16:12:00", meterId: "WM-205", meterName: "Mess Supply", parameter: "Flow Volume", value: "89120", unit: "Liters", flowRate: "42 L/min", pressure: "2.1 bar", powerFactor: "N/A" }
];

export const mockLeaderboard = [
  { rank: 1, name: "Kalpana Chawla Girls Hostel", score: 96, reduction: "18.4%", badge: "Eco Champion 🏆", streak: "4 Weeks", status: "Leading" },
  { rank: 2, name: "Aryabhata Academic Block", score: 92, reduction: "15.2%", badge: "Energy Star ⭐", streak: "3 Weeks", status: "On Track" },
  { rank: 3, name: "Vikram Sarabhai Wing", score: 88, reduction: "12.8%", badge: "Green Innovator 🌿", streak: "2 Weeks", status: "On Track" },
  { rank: 4, name: "Main Admin Tower", score: 81, reduction: "9.5%", badge: "Efficient Office 💡", streak: "1 Week", status: "Improving" },
  { rank: 5, name: "Kalam Boys Hostel", score: 74, reduction: "6.1%", badge: "Rising Saver 📈", streak: "3 Days", status: "Needs Push" },
  { rank: 6, name: "Central Dining & Mess", score: 68, reduction: "4.3%", badge: "High Intensity ⚠️", streak: "N/A", status: "Alert Zone" }
];

export const mockSavingTargets = [
  { id: "TGT-1", title: "Campus Net-Zero Electricity Goal", targetReduction: 20, currentProgress: 14.5, deadline: "31 Dec 2026", status: "On Track", category: "Electricity", impact: "Estimated ₹5.2 Lakhs savings" },
  { id: "TGT-2", title: "Greywater Recycling & Leak Zero", targetReduction: 15, currentProgress: 11.2, deadline: "15 Jan 2027", status: "On Track", category: "Water", impact: "Preserve 1.2M Liters" },
  { id: "TGT-3", title: "Hostel Off-Peak Load Shifting", targetReduction: 25, currentProgress: 18.0, deadline: "28 Feb 2027", status: "On Track", category: "Electricity", impact: "Reduce peak demand tariff" },
  { id: "TGT-4", title: "Academic Block HVAC Optimization", targetReduction: 10, currentProgress: 9.4, deadline: "10 Dec 2026", status: "Almost Done", category: "Energy Efficiency", impact: "Save 8,500 kWh/month" }
];

export const mockUsers = [
  { id: "usr-1", name: "Ananya Deshmukh", email: "ananya.sustainability@sparkwatch.io", role: "Sustainability Director", department: "Green Campus Cell", status: "Active", lastActive: "10 mins ago" },
  { id: "usr-2", name: "Rohan Kapoor", email: "rohan.estate@sparkwatch.io", role: "Facility Manager", department: "Estate & Operations", status: "Active", lastActive: "Just now" },
  { id: "usr-3", name: "Dr. Vikram Joshi", email: "v.joshi@sparkwatch.io", role: "Building Admin", department: "Hostel Committee", status: "Active", lastActive: "1 hour ago" },
  { id: "usr-4", name: "Pooja Malhotra", email: "p.malhotra@sparkwatch.io", role: "Energy Auditor", department: "External Audit Agency", status: "Active", lastActive: "Yesterday" },
  { id: "usr-5", name: "Kunal Mehra", email: "kunal.ops@sparkwatch.io", role: "Technician / Meter Lead", department: "Substation Maintenance", status: "Pending", lastActive: "Invited" }
];
