import Alert from "../models/Alert.js";
import Reading from "../models/Reading.js";

/**
 * ADVANCED FEATURE 1: SMART ANOMALY DETECTION (Rule-based, Explainable, No Paid AI API)
 *
 * Rules:
 * 1. Threshold Breach: Reading exceeds meter configured threshold.
 * 2. Sudden Spike: Consumption > 2.5x the rolling average of recent readings on this meter.
 * 3. Unusual Night-Time Electricity Usage: Significant electricity consumption between 11 PM and 5 AM.
 * 4. Continuous Water Leakage: Consecutive nonzero water readings without dropping to zero baseline.
 */
export const checkThresholdAndAlert = async (meter, calculatedConsumption, readingValue, telemetry = {}) => {
  try {
    if (!meter) return null;

    const detectedAnomalies = [];
    const readingTime = telemetry.timestamp ? new Date(telemetry.timestamp) : new Date();
    const hour = readingTime.getHours();

    // 1. RULE: Threshold breach
    if (meter.thresholdLimit && calculatedConsumption > meter.thresholdLimit) {
      const excess = Math.round(((calculatedConsumption - meter.thresholdLimit) / meter.thresholdLimit) * 100);
      const isCritical = excess > 50;
      detectedAnomalies.push({
        title: `${meter.meterType === "Electricity" ? "Surge" : "Excess Flow"} on ${meter.name} (${meter.meterId})`,
        message: `Current consumption of ${calculatedConsumption} ${meter.unitOfMeasurement} exceeded configured threshold limit of ${meter.thresholdLimit} by ${excess}%.`,
        alertType: isCritical ? "Critical" : "Warning",
        category: meter.meterType === "Electricity" ? "Surge" : "Excess Flow",
        reason: `Rule: Meter threshold limit (${meter.thresholdLimit} ${meter.unitOfMeasurement}) was exceeded by ${excess}%.`,
        thresholdLimit: meter.thresholdLimit,
        actualValue: calculatedConsumption,
      });
    }

    // Fetch previous 5 readings for historical comparison
    const recentReadings = await Reading.find({ meter: meter._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("calculatedConsumption dateTime");

    if (recentReadings.length >= 2) {
      const pastConsumptions = recentReadings.map((r) => r.calculatedConsumption).filter((v) => v > 0);
      if (pastConsumptions.length > 0) {
        const avgPast = pastConsumptions.reduce((a, b) => a + b, 0) / pastConsumptions.length;

        // 2. RULE: Sudden Spike (> 2.5x rolling average)
        if (avgPast > 0 && calculatedConsumption >= avgPast * 2.5 && calculatedConsumption > 10) {
          const spikeMultiple = (calculatedConsumption / avgPast).toFixed(1);
          detectedAnomalies.push({
            title: `Sudden Spike detected on ${meter.name} (${meter.meterId})`,
            message: `Consumption spiked to ${calculatedConsumption} ${meter.unitOfMeasurement}, which is ${spikeMultiple}x above the recent average of ${avgPast.toFixed(1)} ${meter.unitOfMeasurement}.`,
            alertType: "Warning",
            category: meter.meterType === "Electricity" ? "Surge" : "Water",
            reason: `Rule: Rapid jump detected. Usage is ${spikeMultiple}x higher than recent rolling baseline (${avgPast.toFixed(1)} ${meter.unitOfMeasurement}).`,
            thresholdLimit: Math.round(avgPast * 2.5),
            actualValue: calculatedConsumption,
          });
        }
      }
    }

    // 3. RULE: Unusual Night-Time Electricity Usage (between 11:00 PM and 5:00 AM)
    if (meter.meterType === "Electricity" && (hour >= 23 || hour < 5)) {
      const nightThreshold = (meter.thresholdLimit ? meter.thresholdLimit * 0.4 : 50);
      if (calculatedConsumption > nightThreshold) {
        detectedAnomalies.push({
          title: `Unusual Night-Time Electricity Usage on ${meter.name}`,
          message: `Recorded ${calculatedConsumption} ${meter.unitOfMeasurement} during off-peak night hours (${hour}:00 hrs). Expected idle baseline is below ${nightThreshold.toFixed(1)} ${meter.unitOfMeasurement}.`,
          alertType: "Warning",
          category: "Electricity",
          reason: `Rule: Night-time monitoring (11 PM - 5 AM). Active load exceeded idle baseline of ${nightThreshold.toFixed(1)} ${meter.unitOfMeasurement}. Possible HVAC/lighting left on.`,
          thresholdLimit: nightThreshold,
          actualValue: calculatedConsumption,
        });
      }
    }

    // 4. RULE: Possible Water Leakage (continuous water flow across recent readings)
    if (meter.meterType === "Water" && calculatedConsumption > 0) {
      if (recentReadings.length >= 3) {
        const allPositive = recentReadings.every((r) => r.calculatedConsumption > 0);
        if (allPositive) {
          detectedAnomalies.push({
            title: `Suspected Continuous Water Leakage on ${meter.name}`,
            message: `Water meter has recorded non-stop flow across the last ${recentReadings.length + 1} consecutive intervals without returning to zero baseline.`,
            alertType: "Critical",
            category: "Leakage",
            reason: `Rule: Continuous flow anomaly. Pipe or reservoir valve has not rested, indicating persistent seepage or open tap.`,
            thresholdLimit: 0,
            actualValue: calculatedConsumption,
          });
        }
      }
    }

    // Save detected alerts to MongoDB
    const createdAlerts = [];
    for (const anomaly of detectedAnomalies) {
      // Prevent duplicate unresolved alert for same meter and category within the last 15 minutes
      const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);
      const existing = await Alert.findOne({
        meter: meter._id,
        category: anomaly.category,
        status: { $in: ["Unresolved", "Investigating"] },
        createdAt: { $gte: fifteenMinsAgo },
      });

      if (!existing) {
        const alert = await Alert.create({
          title: anomaly.title,
          message: `${anomaly.message} Reason: ${anomaly.reason}`,
          alertType: anomaly.alertType,
          category: anomaly.category,
          meter: meter._id,
          building: meter.building,
          locationText: `${meter.name} - Meter Code: ${meter.meterId}`,
          thresholdLimit: anomaly.thresholdLimit,
          actualValue: anomaly.actualValue,
          status: "Unresolved",
        });
        createdAlerts.push(alert);
      }
    }

    return createdAlerts.length > 0 ? createdAlerts[0] : null;
  } catch (error) {
    console.error("Error in checkThresholdAndAlert service:", error.message);
    return null;
  }
};
