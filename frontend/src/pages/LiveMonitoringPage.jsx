import React, { useState, useEffect } from 'react';
import { PageHeader, Card } from '../components/ui/Cards';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import { Zap, Droplets, Play, Square, AlertTriangle } from 'lucide-react';

export default function LiveMonitoringPage() {
  const { isAdmin, isFacilityManager } = useAuth();
  const [socketConnected, setSocketConnected] = useState(false);
  const [simulatorRunning, setSimulatorRunning] = useState(false);
  const [simLoading, setSimLoading] = useState(false);
  const [liveKwh, setLiveKwh] = useState(482.4);
  const [liveFlow, setLiveFlow] = useState(148);
  const [pulse, setPulse] = useState(true);
  const [recentTicks, setRecentTicks] = useState([]);
  const [activeAlerts, setActiveAlerts] = useState([]);

  const fetchSimStatus = async () => {
    try {
      const res = await api.get('/simulator/status');
      if (res.data?.success) {
        setSimulatorRunning(res.data.data.isRunning);
      }
    } catch (err) {
      console.error('Error fetching sim status:', err);
    }
  };

  useEffect(() => {
    fetchSimStatus();

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      setSocketConnected(true);
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
    });

    socket.on('simulator-status', (data) => {
      setSimulatorRunning(data.isRunning);
    });

    socket.on('telemetry-tick', (tick) => {
      setPulse((p) => !p);

      if (tick.meterType === 'Electricity') {
        setLiveKwh((prev) => +(prev + tick.consumptionDelta * 0.05).toFixed(1));
      } else {
        setLiveFlow((prev) => Math.round(prev + (tick.consumptionDelta > 100 ? 5 : -3)));
      }

      setRecentTicks((prev) => [tick, ...prev.slice(0, 14)]);

      if (tick.alert) {
        setActiveAlerts((prev) => [tick.alert, ...prev.slice(0, 4)]);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleStartSimulator = async () => {
    try {
      setSimLoading(true);
      const res = await api.post('/simulator/start');
      if (res.data?.success) {
        setSimulatorRunning(true);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to start simulator');
    } finally {
      setSimLoading(false);
    }
  };

  const handleStopSimulator = async () => {
    try {
      setSimLoading(true);
      const res = await api.post('/simulator/stop');
      if (res.data?.success) {
        setSimulatorRunning(false);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to stop simulator');
    } finally {
      setSimLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Monitoring & Meter Simulator"
        description="Real-time Socket.io telemetry terminal. Stream electricity & water sub-meter readings without physical hardware."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {/* Live Socket indicator */}
            <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-400">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  socketConnected ? 'bg-emerald-400 shadow-xs shadow-emerald-400' : 'bg-rose-500'
                } ${pulse ? 'scale-125' : 'scale-100'} transition-transform`}
              />
              <span className="font-mono text-[11px]">
                {socketConnected ? 'Socket.io Connected' : 'Reconnecting...'}
              </span>
            </div>

            {/* Simulator Controls */}
            {(isAdmin || isFacilityManager) &&
              (simulatorRunning ? (
                <button
                  onClick={handleStopSimulator}
                  disabled={simLoading}
                  className="flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-rose-500/20 hover:bg-rose-400 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>Stop Simulator</span>
                </button>
              ) : (
                <button
                  onClick={handleStartSimulator}
                  disabled={simLoading}
                  className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Start Live Simulator</span>
                </button>
              ))}
          </div>
        }
      />

      {/* Simulator Running Notification Bar */}
      {simulatorRunning && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="h-3 w-3 rounded-full bg-emerald-400 animate-ping" />
            <div>
              <span className="font-bold text-emerald-300 block">
                ⚡ Live Simulator Active — Emitting Real-Time Telemetry Ticks
              </span>
              <span className="text-slate-300 text-[11px]">
                Generating electricity & water meter readings every 3 seconds into MongoDB Atlas and testing anomaly rules.
              </span>
            </div>
          </div>
          <span className="font-mono text-xs font-bold text-emerald-400 bg-[#09101E] px-3 py-1 rounded-lg border border-emerald-500/30 shrink-0">
            3s / Tick
          </span>
        </div>
      )}

      {/* Live Big Metric Panels */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Electricity live load */}
        <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/15 via-[#0D1526] to-[#0D1526] p-6 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-400">
                <Zap className="h-5 w-5" />
              </span>
              <span className="font-bold text-white text-sm">Instantaneous Active Grid Load</span>
            </div>
            <span className="rounded-md bg-amber-500/20 border border-amber-500/30 px-2.5 py-0.5 text-[10px] font-mono font-bold text-amber-300 animate-pulse">
              LIVE TELEMETRY
            </span>
          </div>
          <div className="mt-6 flex items-baseline gap-2">
            <span className="text-5xl font-black text-white font-mono tracking-tight tabular-nums">
              {liveKwh}
            </span>
            <span className="text-amber-400 text-sm font-bold">kW / h</span>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-3">
            <span>Main Institutional Incomer</span>
            <span className="font-mono text-slate-300">Voltage: ~234 V • PF: 0.94</span>
          </div>
        </div>

        {/* Water live flow */}
        <div className="relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/15 via-[#0D1526] to-[#0D1526] p-6 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-400">
                <Droplets className="h-5 w-5" />
              </span>
              <span className="font-bold text-white text-sm">Central Intake & Borewell Flow</span>
            </div>
            <span className="rounded-md bg-cyan-500/20 border border-cyan-500/30 px-2.5 py-0.5 text-[10px] font-mono font-bold text-cyan-300 animate-pulse">
              LIVE TELEMETRY
            </span>
          </div>
          <div className="mt-6 flex items-baseline gap-2">
            <span className="text-5xl font-black text-white font-mono tracking-tight tabular-nums">
              {liveFlow}
            </span>
            <span className="text-cyan-400 text-sm font-bold">Liters / min</span>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-3">
            <span>Central Overhead Sump & Tanks</span>
            <span className="font-mono text-slate-300">Pressure: 3.2 Bar • Normal</span>
          </div>
        </div>
      </div>

      {/* Live Stream Table & Anomaly Trigger Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card title="Real-Time Telemetry Stream (Socket.IO Ingested)">
            {recentTicks.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                {simulatorRunning
                  ? 'Waiting for next simulated tick...'
                  : 'Simulator is idle. Click "Start Live Simulator" above to generate real-time readings.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 bg-[#09101E] text-slate-400 uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-2.5 px-3">Meter</th>
                      <th className="py-2.5 px-3">Type</th>
                      <th className="py-2.5 px-3">Delta Value</th>
                      <th className="py-2.5 px-3">Cumulative</th>
                      <th className="py-2.5 px-3">Timestamp</th>
                      <th className="py-2.5 px-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-slate-300">
                    {recentTicks.map((t, idx) => (
                      <tr key={idx} className="hover:bg-[#131E36]/60 transition-colors">
                        <td className="py-2.5 px-3">
                          <span className="font-mono font-bold text-white block">{t.meterId}</span>
                          <span className="text-[10px] text-slate-400">{t.meterName}</span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                              t.meterType === 'Electricity'
                                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25'
                                : 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25'
                            }`}
                          >
                            {t.meterType === 'Electricity' ? (
                              <Zap className="h-3 w-3" />
                            ) : (
                              <Droplets className="h-3 w-3" />
                            )}
                            {t.meterType}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-emerald-400 tabular-nums">
                          +{t.consumptionDelta} {t.unit}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-300 tabular-nums">
                          {t.readingValue?.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-slate-400 font-mono text-[11px]">
                          {new Date(t.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          {t.isSpike ? (
                            <span className="rounded-md bg-rose-500/20 border border-rose-500/40 px-2 py-0.5 text-[10px] font-extrabold text-rose-400">
                              SPIKE
                            </span>
                          ) : (
                            <span className="rounded-md bg-emerald-500/20 border border-emerald-500/35 px-2 py-0.5 text-[10px] font-extrabold text-emerald-400">
                              NORMAL
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* Live Detected Anomalies Feed */}
        <div>
          <Card title="Live Anomaly Triggers">
            {activeAlerts.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No recent threshold breaches. All simulated readings within normal limits.
              </div>
            ) : (
              <div className="space-y-3">
                {activeAlerts.map((a, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-rose-300 flex items-center gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                        {a.title}
                      </span>
                      <span className="rounded bg-rose-500/25 px-1.5 py-0.5 text-[10px] font-mono font-bold text-rose-300 shrink-0">
                        {a.alertType}
                      </span>
                    </div>
                    <p className="mt-1.5 text-slate-300 text-[11px] leading-relaxed">{a.message}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
