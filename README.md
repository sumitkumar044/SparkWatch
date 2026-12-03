# ⚡ Spark Watch: Intelligent Campus Energy & Water Sustainability OS

> **A Next-Generation MERN Platform for Real-Time Institutional Resource Monitoring, Anomaly Detection, Carbon Accounting, and Dynamic Conservation Gamification.**

[![MERN Stack](https://img.shields.io/badge/Stack-MongoDB%20%7C%20Express%20%7C%20React%20%7C%20Node.js-green.svg)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Vite Build](https://img.shields.io/badge/Vite-Production%20Ready-emerald.svg)](https://vitejs.dev/)
[![Zero Paid APIs](https://img.shields.io/badge/AI%20%26%20Telemetry-100%25%20Zero%20Paid%20APIs-purple.svg)]()

---

## 📖 Table of Contents
1. [Project Overview & Problem Statement](#-project-overview--problem-statement)
2. [Key Objectives & Hackathon Highlights](#-key-objectives--hackathon-highlights)
3. [Core Feature Breakdown](#-core-feature-breakdown)
4. [Technology Stack](#-technology-stack)
5. [System Architecture & Data Flow (DFD Level 0 & 1)](#-system-architecture--data-flow)
6. [Database Schema & Collections](#-database-schema--collections)
7. [Installation & Quick Start Guide](#-installation--quick-start-guide)
8. [Demo Credentials & Seeded Data](#-demo-credentials--seeded-data)
9. [Live Meter Simulator Guide](#-live-meter-simulator-guide)
10. [REST API Endpoints Reference](#-rest-api-endpoints-reference)
11. [Hackathon Pitch & Presentation Script](#-hackathon-pitch--presentation-script)
12. [Future Roadmap](#-future-roadmap)

---

## 🌟 Project Overview & Problem Statement

### 🚨 The Problem
Educational institutions, universities, and commercial enterprise campuses consume millions of kilowatt-hours of electricity and millions of liters of water each month. However:
- **Blind Consumption:** Institutional utilities are measured only once a month via bulk utility meters. Sub-meter level leakages and power surges go unnoticed for weeks.
- **Water Wastage:** Ruptured pipes, valve failures, and overhead sump overflow remain undetected during night hours.
- **Lack of Accountability:** Hostel tenants, student residents, and department occupants have zero visibility into their resource footprints and have no incentive to conserve.
- **Expensive Black-Box Solutions:** Existing enterprise BMS (Building Management Systems) require costly proprietary hardware and recurring cloud AI subscription fees.

### 💡 The Solution: Spark Watch
**Spark Watch** is an open, scalable, and responsive Sustainability Operating System. It pairs real-time sub-meter telemetry (using standard Modbus/Pulse interfaces or our built-in hardware-free Socket.IO simulator) with:
1. **Explainable Rule-Based Anomaly Detection** (identifying surges, night loads, and pipe leaks with human-readable rationales).
2. **Progressive Tariff & What-If Bill Estimator** (calculating discom tiers and projecting monetary savings).
3. **GHG Scope 1 & 2 Carbon Footprint Accounting** (translating kWh and diesel fuel into equivalent $tCO_2e$ and tree offsets).
4. **Gamified Eco-Leaderboards** (incentivizing hostels with monthly podium ranks and badges).

---

## 🎯 Key Objectives & Hackathon Highlights

- **100% Free & Open:** Zero paid third-party AI APIs; runs purely on open algorithms, Node.js, Express, and MongoDB.
- **Hardware-Free Demonstration:** Includes a built-in **Live IoT Telemetry Simulator** that streams sub-second electrical and hydraulic readings over Socket.IO.
- **Strict Role-Based Access Control (RBAC):** Distinct workflows for **System Administrators**, **Facility Managers**, and **Student/Staff Residents**.
- **Data Integrity Enforced:** Validates incremental meter reads, rejecting retroactive or decreasing telemetry inputs.
- **Production-Grade UI:** 18 handcrafted, high-contrast, responsive dashboard views designed in Tailwind CSS with dark-accented emerald sustainability styling.

---

## 🚀 Core Feature Breakdown

| Feature Module | Capabilities |
| :--- | :--- |
| **1. Smart Anomaly Detection** | Detects threshold breaches, >2.5x sudden load surges, abnormal off-peak night consumption (11 PM - 5 AM), and persistent non-zero water flow (pipe leakage). Explains every alert reason. |
| **2. Dynamic Tariff & Bill Estimator** | Configurable progressive slabs (Base, Peak, High Demand), fixed demand charges, water sewerage surcharges, and a real-time **What-If Savings Slider** showing monthly & annualized ₹ savings. |
| **3. Eco-Challenges & Leaderboard** | Tracks month-on-month conservation between hostels. Assigns podium ranks (🥇 Gold, 🥈 Silver, 🥉 Bronze) and calculates sustainability scores out of 100. |
| **4. Carbon Footprint Accounting** | Computes Scope 1 (backup diesel generator) & Scope 2 (grid electricity) GHG emissions compliant with CEA India standards (`0.82 kg CO2 / kWh`), plus mature tree planting offsets. |
| **5. Live Telemetry & Meter Simulator** | Socket.IO engine emitting real-time telemetry every 3 seconds to test dashboard responsiveness, chart re-rendering, and instant alert popups without hardware. |
| **6. Usage Forecast** | 5-Day Simple Moving Average (SMA) load projection modeling academic calendar weekend dips (-35%) with complete methodology transparency. |
| **7. Reading & Batch CSV Ingestion** | Manual read ingestion with decrease validation, downloadable dynamic sample CSV templates, and batch CSV ingestion summaries. |
| **8. Facility Hierarchy Management** | CRUD operations for Campus Buildings, Floors, and Rooms with automated cascading relational safeguards. |

---

## 💻 Technology Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, React Router DOM v7, Chart.js, React-Chartjs-2, Lucide React icons, Socket.io-client.
- **Backend:** Node.js (v20+), Express.js (MVC Pattern), Socket.IO (WebSockets server).
- **Database:** MongoDB Atlas (Cloud Database), Mongoose ODM v8.
- **Security & Auth:** JSON Web Tokens (JWT), BcryptJS (Salted password hashing), CORS, Express middleware guardrails.

---

## 🏗️ System Architecture & Data Flow

```
                      +---------------------------------------+
                      |       USER ACCESS TIERS               |
                      |  [Admin]  [Facility Mgr]  [Resident]  |
                      +-------------------+-------------------+
                                          | (HTTPS / WSS)
                                          v
+---------------------------------------------------------------------------------+
|                               REACT FRONTEND (VITE)                             |
|  - AuthContext (JWT)            - Live Telemetry Stream     - Tariff What-If    |
|  - 18 Responsive Views          - Chart.js Visualizations   - Leaderboard Pods  |
+-----------------------------------------+---------------------------------------+
                                          | (Axios REST + Socket.io Events)
                                          v
+---------------------------------------------------------------------------------+
|                               EXPRESS.JS BACKEND                                |
|  +--------------------+  +----------------------+  +-------------------------+  |
|  |  Auth Middleware   |  |  Socket.IO Engine    |  |  Simulator Service      |  |
|  |  (RBAC + JWT)      |  |  (Live Telemetry)    |  |  (3s Hardware-Free Tick) |  |
|  +--------------------+  +----------------------+  +-------------------------+  |
|  +--------------------+  +----------------------+  +-------------------------+  |
|  |  Anomaly Engine    |  |  Tariff Calculator   |  |  Forecast (SMA Window)  |  |
|  |  (Explainable Rule)|  |  (Slabs + Savings)   |  |  (Moving Average Engine)|  |
|  +--------------------+  +----------------------+  +-------------------------+  |
+-----------------------------------------+---------------------------------------+
                                          |
                                          v
+---------------------------------------------------------------------------------+
|                            MONGODB ATLAS CLOUD                                  |
|  - Users          - Buildings       - Floors & Rooms      - Smart Meters        |
|  - Readings       - Alerts          - Saving Targets      - Tariff Configs      |
+---------------------------------------------------------------------------------+
```

### Data Flow Diagrams (DFD)

#### Level 0 DFD (Context Diagram)
```
[ Meter Telemetry / Simulator ] ---> ( Spark Watch OS ) <---> [ MongoDB Atlas ]
[ Facility Manager / Admin ]    ---> ( Spark Watch OS ) <---> [ Users / Residents ]
[ Discom / Tariff Settings ]    ---> ( Spark Watch OS ) ---> [ Alerts / Invoices / Scores ]
```

#### Level 1 DFD (Subsystem Breakdown)
1. **Telemetry Input:** Raw Modbus/Pulse pulses or simulator triggers `POST /api/readings`.
2. **Validation & Calculation:** Controller compares `readingValue` against `meter.lastReading`. Computes consumption delta: `Current - Previous`. Rejects negative or decreasing reads.
3. **Anomaly Inspection:** `alertService.js` evaluates:
   - Consumption > Configured threshold limit.
   - Consumption > 2.5x rolling baseline average.
   - Off-peak night electricity draw (11 PM - 5 AM).
   - Continuous non-zero water flow across 3 consecutive checks.
4. **Broadcast & Store:** Persists to `readings` collection. Emits WebSocket event `telemetry-tick` to connected clients. If anomaly exists, creates `alerts` record and broadcasts alert notice.
5. **Analytics & Aggregation:** Pipelines compute daily, weekly, and monthly totals, carbon footprint conversions, and leaderboard scores.

---

## 🗄️ Database Schema & Collections

1. **`users`**: `name`, `email`, `password` (bcrypt hash), `role` (Admin | Facility Manager | Resident), `assignedBuilding`, `department`, `status`.
2. **`buildings`**: `name`, `code`, `category` (Hostel | Academic | Utility | Dining), `details` (floors, rooms, occupancy), `efficiencyRating` (A+, A, B+, B).
3. **`floors`**: `building` (ref), `floorNumber`, `floorName`, `description`.
4. **`rooms`**: `building` (ref), `floor` (ref), `roomNumber`, `roomType`, `capacity`, `acUnits`, `waterFixtures`.
5. **`meters`**: `meterId` (unique), `name`, `meterType` (Electricity | Water), `building` (ref), `floor` (ref), `unitOfMeasurement` (kWh | Liters), `thresholdLimit`, `model`, `communicationProtocol`, `lastReading`.
6. **`readings`**: `meter` (ref), `meterId`, `meterType`, `readingValue`, `previousReading`, `calculatedConsumption`, `dateTime`, `telemetry` (voltage, powerFactor, flowRate), `isSpike`.
7. **`alerts`**: `title`, `message`, `alertType` (Critical | Warning | Info), `category` (Surge | Leakage | Excess Flow), `meter` (ref), `building` (ref), `thresholdLimit`, `actualValue`, `status` (Unresolved | Resolved).
8. **`savingtargets`**: `title`, `category`, `targetReductionPercentage`, `currentProgressPercentage`, `deadline`, `estimatedFinancialSaving`, `status`, `building` (ref).
9. **`ecochallenges`**: `title`, `description`, `badgeName`, `targetType`, `participatingBuildings`, `leaderboardScores`, `startDate`, `endDate`, `isActive`.
10. **`tariffconfigs`**: `electricitySlabs`, `electricityFixedCharge`, `electricityTaxPercentage`, `waterRatePerKL`, `waterSewerageChargePercent`, `gridEmissionFactorKgPerKwh`, `dieselGeneratorKgPerLiter`.

---

## 🛠️ Installation & Quick Start Guide

### Prerequisites
- Node.js v18.0.0 or higher
- Git
- Free MongoDB Atlas URI (or local MongoDB server on `localhost:27017`)

### 1. Clone the Repository
```bash
git clone https://github.com/raj-keshari123446/Spark-Watch.git
cd Spark-Watch
```

### 2. Configure Backend Environment
Create `backend/.env` based on `backend/.env.example`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.your-db.mongodb.net/sparkwatch?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_random_key_2026
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 3. Install Dependencies
```bash
# Install backend packages
cd backend
npm install

# Install frontend packages
cd ../frontend
npm install
```

### 4. Seed 30-Day Hackathon Demo Data
Populates 3 realistic hostels, 1 academic complex, smart meters, and 30 days of telemetry:
```bash
cd ../backend
node seeders/seedHackathonDemo.js
```

### 5. Launch the Application
Run backend and frontend in two separate terminals:

**Terminal 1 (Backend API & Socket Server):**
```bash
cd backend
node server.js
# Backend runs on http://localhost:5000
```

**Terminal 2 (Frontend Client):**
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:5173
```

Open `http://localhost:5173` in your browser!

---

## 🔑 Demo Credentials & Seeded Data

All accounts are pre-configured with the default password: `password123`

| Role | Email | Password | Access Highlights |
| :--- | :--- | :--- | :--- |
| **👑 System Admin** | `admin@sparkwatch.io` | `password123` | Full control: Add buildings/managers, edit tariffs, view all metrics & incident reports. |
| **🏢 Facility Manager** | `manager@sparkwatch.io` | `password123` | Ingest readings, batch upload CSVs, manage Kalam Hostel meters & resolve alerts. |
| **🏠 Student Resident** | `resident@sparkwatch.io` | `password123` | Kalam Hostel tenant: View live monitoring grid, eco leaderboard, targets & eco challenges. |

---

## 🕹️ Live Meter Simulator Guide

To demonstrate real-time telemetry streaming **without physical sensors**:
1. Log in as **Admin** or **Facility Manager**.
2. Navigate to **Live Monitoring** (`/live-monitoring`).
3. Click the green **"Start Live Simulator"** button.
4. **What Happens Live:**
   - Every **3 seconds**, realistic power and water consumption ticks are generated into MongoDB Atlas.
   - The **Instantaneous Active Load** and **Water Flow** gauges update instantly via Socket.IO.
   - Telemetry table rows populate in real-time.
   - A **15% probability anomaly injector** triggers real threshold breach notifications in the *Live Anomaly Triggers* side card.
5. Click **"Stop Simulator"** at any time to pause the telemetry stream.

---

## 📡 REST API Endpoints Reference

### 🔐 Authentication & Users
- `POST /api/auth/register` - Public resident registration (forces role: `Resident`).
- `POST /api/auth/login` - Authenticate user & issue JWT bearer token.
- `GET /api/auth/me` - Retrieve current user profile & assigned building.
- `POST /api/auth/admin/create-user` - Admin-only endpoint to create Facility Managers or Admins.
- `GET /api/users` - Fetch user list (Admin only).
- `PUT /api/users/:id` - Update user role, status, or assigned facility.
- `DELETE /api/users/:id` - Delete user account (Admin only).

### 🏢 Facility Management
- `GET /api/buildings` - List buildings with search & category filters.
- `POST /api/buildings` - Create campus building (Admin only).
- `PUT /api/buildings/:id` - Edit building details (Admin only).
- `DELETE /api/buildings/:id` - Delete building with cascading floor/room cleanup (Admin only).
- `GET /api/floors` & `POST /api/floors` - Floor management.
- `GET /api/rooms` & `POST /api/rooms` - Room management.

### ⚡ Smart Meters & Readings
- `GET /api/meters` - List meters filtered by `meterType` (Electricity/Water).
- `POST /api/meters` - Register new smart meter with threshold limits.
- `GET /api/readings` - Paginated telemetry reading history.
- `POST /api/readings` - Ingest single meter reading (Validates against decreasing values).
- `POST /api/readings/import-csv` - Batch upload readings from CSV rows.
- `GET /api/readings/analytics` - Aggregated daily/weekly/monthly consumption curves.
- `GET /api/readings/summary` - Campus-wide active load & reservoir summary.

### 🌿 Advanced Sustainability & Simulation
- `GET /api/tariffs/config` - Retrieve institutional tariff slabs & utility rates.
- `PUT /api/tariffs/config` - Update discom billing rates (Admin only).
- `POST /api/tariffs/estimate` - Calculate progressive bill & what-if savings.
- `GET /api/leaderboard/dynamic` - Dynamic monthly inter-hostel ranking & podium positions.
- `GET /api/carbon/footprint` - Scope 1 & 2 GHG CO2 equivalent calculations & tree offsets.
- `GET /api/forecast/predictive` - 5-Day moving average load projection.
- `POST /api/simulator/start` & `POST /api/simulator/stop` - Toggle Socket.IO IoT telemetry stream.
- `GET /api/alerts` & `PUT /api/alerts/:id` - Query anomaly alerts and mark as resolved.

---

## 🎤 Hackathon Pitch & Presentation Script

### 🕒 3-Minute Demo Pitch Guide

#### 0:00 - 0:30 (The Hook & Problem)
> *"Judges, university campuses in India spend tens of lakhs every single month on electricity and water. Yet, almost 20% to 30% of that expenditure is lost to undetected midnight water tank overflows, malfunctioning HVAC compressors, and unmetered hostel wastage. Today, we present **Spark Watch**—an intelligent, hardware-independent Sustainability Operating System built on the MERN stack."*

#### 0:30 - 1:15 (Live Telemetry & Anomaly Demonstration)
> *(Open `/live-monitoring` in browser)*
> *"Notice the green Socket.IO badge. With one click on **'Start Live Simulator'**, our server starts emitting real-time sub-meter telemetry across our 3 campus hostels. Look at the cards and table—every 3 seconds, actual data is committed into MongoDB Atlas. And watch here—an automatic power surge occurred on Kalam Hostel Feeder EM-101. Spark Watch immediately flagged it with a transparent, human-readable reason, without relying on any expensive or paid AI API."*

#### 1:15 - 2:00 (Actionable Financials & Carbon Accounting)
> *(Navigate to `/bill-estimator` and slide the What-If slider)*
> *"Facility managers need actionable numbers, not just graphs. On our **Tariff & Bill Estimator**, progressive discom tiers and municipal rates calculate the exact gross invoice. With our **What-If Savings Calculator**, setting a 15% reduction goal instantly calculates monthly and annualized rupee savings. Simultaneously, on `/carbon-footprint`, that saved energy is converted into verified GHG Scope 1 & Scope 2 metrics and trees required for sequestration."*

#### 2:00 - 2:30 (Gamification & Student Engagement)
> *(Navigate to `/leaderboard`)*
> *"Sustainability succeeds when residents participate. Our **Eco Leaderboard** turns conservation into a tournament between Kalam, Kalpana Chawla, and Vivekananda hostels. Verified meter reductions automatically award Gold, Silver, and Bronze podium rankings and digital achievement badges."*

#### 2:30 - 3:00 (Security & Conclusion)
> *(Highlight role badges and logout)*
> *"Spark Watch enforces strict Role-Based Access Control where only Admins can create buildings or managers, passwords are cryptographically hashed, and all endpoints are protected by 256-bit JWTs. Spark Watch empowers educational institutions to transform into Net-Zero Green Campuses. Thank you!"*

---

## 🔮 Future Roadmap

1. **Hardware Gateway Bridges:** Integration of LoRaWAN TTN (The Things Network) & ESP32 Modbus RS485 physical hardware bridges for automated field deployment.
2. **Dynamic Demand-Response (Peak Shaving):** Automated relay cutoffs for non-critical loads (e.g. corridor geysers) during discom peak tariff windows.
3. **Solar PV & Microgrid Accounting:** Integration of rooftop solar inverter telemetry to track self-consumption versus grid draw.
4. **Automated WhatsApp / Telegram Emergency Bot:** Webhook integrations for instant push notifications on critical hydraulic rupture events.

---

<p align="center">
  <b>Built with 💚 for Campus Sustainability & Resource Conservation.</b><br>
  Spark Watch &copy; 2026. All rights reserved.
</p>
#   S p a r k W a t c h  
 #   S p a r k W a t c h  
 