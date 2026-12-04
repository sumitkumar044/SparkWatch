import Meter from "../models/Meter.js";
import Reading from "../models/Reading.js";
import { checkThresholdAndAlert } from "./alertService.js";

/**
 * ADVANCED FEATURE 5: LIVE METER READING SIMULATOR (Socket.IO + Serverless Hybrid Engine)
 *
 * Simulates real-time electricity and water telemetry ticks without physical hardware.
 * Rotates evenly across ALL active meters (including newly registered meters),
 * ingests into MongoDB, checks smart anomaly rules, and broadcasts real-time socket events
 * (plus returns ticks directly over HTTP for serverless environments like Vercel).
 */
class MeterSimulatorService {
  constructor() {
    this.isRunning = false;
    this.intervalId = null;
    this.io = null;
    this.tickIntervalMs = 3000; // Emit tick every 3 seconds
    this.roundRobinCursor = 0;
    this.simulatedInSession = new Set();
    this.recentTicks = [];
    this.stats = {
      ticksCount: 0,
      readingsGenerated: 0,
      alertsTriggered: 0,
      startedAt: null,
    };
  }

  setIO(ioInstance) {
    this.io = ioInstance;
  }

  getStatus() {
    return {
      isRunning: this.isRunning,
      tickIntervalMs: this.tickIntervalMs,
      serverlessMode: Boolean(process.env.VERCEL),
      stats: this.stats,
      recentTicks: this.recentTicks.slice(0, 15),
    };
  }

  async start() {
    const isServerless = Boolean(process.env.VERCEL);

    if (this.isRunning && !isServerless) {
      return { ...this.getStatus(), ticks: [] };
    }

    this.isRunning = true;
    this.roundRobinCursor = 0;
    this.simulatedInSession = new Set();
    this.stats.startedAt = new Date();

    console.log("⚡ Starting Spark Watch Live Telemetry Simulator...");

    if (this.io) {
      this.io.emit("simulator-status", { isRunning: true });
    }

    // Run first tick immediately so client gets instant telemetry
    const ticks = await this.runTick();

    // Only keep background interval on persistent Node servers (not Vercel serverless)
    if (!isServerless && !this.intervalId) {
      this.intervalId = setInterval(async () => {
        await this.runTick();
      }, this.tickIntervalMs);
    }

    return { ...this.getStatus(), ticks };
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log("🛑 Spark Watch Live Telemetry Simulator Stopped.");

    if (this.io) {
      this.io.emit("simulator-status", { isRunning: false });
    }

    return this.getStatus();
  }

  async simulateSingleMeter(meter) {
    const isElectricity = meter.meterType === "Electricity";
    const injectSpike = Math.random() < 0.15; // 15% probability of spike

    let consumptionDelta = 0;
    if (isElectricity) {
      consumptionDelta = injectSpike
        ? Math.round((meter.thresholdLimit || 50) * (1.3 + Math.random() * 0.8))
        : Math.round(5 + Math.random() * 30);
    } else {
      consumptionDelta = injectSpike
        ? Math.round((meter.thresholdLimit || 2000) * (1.2 + Math.random() * 0.5))
        : Math.round(50 + Math.random() * 350);
    }

    const prevValue = Number(meter.lastReading?.value ?? 0);
    const newReadingValue = prevValue + consumptionDelta;

    const isSpike = consumptionDelta > (meter.thresholdLimit || Infinity);
    const newReading = await Reading.create({
      meter: meter._id,
      meterId: meter.meterId,
      meterType: meter.meterType,
      readingValue: newReadingValue,
      previousReading: prevValue,
      calculatedConsumption: consumptionDelta,
      unitOfMeasurement: meter.unitOfMeasurement,
      dateTime: new Date(),
      telemetry: {
        voltage: isElectricity ? +(228 + Math.random() * 8).toFixed(1) : undefined,
        powerFactor: isElectricity ? +(0.92 + Math.random() * 0.06).toFixed(2) : undefined,
        pressure: !isElectricity ? +(2.8 + Math.random() * 0.6).toFixed(1) : undefined,
        flowRate: !isElectricity ? +(110 + Math.random() * 40).toFixed(1) : undefined,
      },
      isSpike,
    });

    meter.lastReading = {
      value: newReadingValue,
      timestamp: newReading.dateTime,
    };
    await meter.save();

    this.stats.readingsGenerated += 1;

    const generatedAlert = await checkThresholdAndAlert(
      meter,
      consumptionDelta,
      newReadingValue,
      { timestamp: newReading.dateTime }
    );

    if (generatedAlert) {
      this.stats.alertsTriggered += 1;
    }

    const payload = {
      meterId: meter.meterId,
      meterName: meter.name,
      meterType: meter.meterType,
      buildingId: meter.building,
      readingValue: newReadingValue,
      previousReading: prevValue,
      consumptionDelta,
      unit: meter.unitOfMeasurement,
      isSpike,
      timestamp: newReading.dateTime,
      alert: generatedAlert || null,
    };

    this.recentTicks = [payload, ...this.recentTicks.slice(0, 24)];

    if (this.io) {
      this.io.emit("telemetry-tick", payload);
      this.io.to(`building-${meter.building}`).emit("building-telemetry", payload);
    }

    return payload;
  }

  async runTick() {
    try {
      this.stats.ticksCount += 1;

      // Query ALL active meters, sorted newest first so newly created meters update immediately
      const meters = await Meter.find({ status: "Active" }).sort({ createdAt: -1 });
      if (meters.length === 0) return [];

      // Prioritize any newly added/unsimulated active meters first, then round-robin 3 meters per tick
      const unsimulated = meters.filter((m) => !this.simulatedInSession.has(m._id.toString()));
      const selected = [];

      for (const m of unsimulated) {
        if (selected.length >= 3) break;
        selected.push(m);
      }

      let offset = 0;
      while (selected.length < Math.min(3, meters.length) && offset < meters.length) {
        const candidate = meters[(this.roundRobinCursor + offset) % meters.length];
        if (!selected.some((s) => s._id.toString() === candidate._id.toString())) {
          selected.push(candidate);
        }
        offset += 1;
      }

      const generatedTicks = [];
      for (const meter of selected) {
        this.simulatedInSession.add(meter._id.toString());
        const tick = await this.simulateSingleMeter(meter);
        generatedTicks.push(tick);
      }

      this.roundRobinCursor = (this.roundRobinCursor + selected.length) % meters.length;
      return generatedTicks;
    } catch (err) {
      console.error("Error in simulator runTick:", err.message);
      return [];
    }
  }
}

export const simulator = new MeterSimulatorService();
