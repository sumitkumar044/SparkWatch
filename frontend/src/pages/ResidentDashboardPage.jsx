import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { io } from 'socket.io-client';
import { PageHeader, Card, StatCard } from '../components/ui/Cards';
import api, { SOCKET_URL, IS_SERVERLESS_BACKEND } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Building2,
  Zap,
  Droplets,
  Activity,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Clock,
  Radio,
} from 'lucide-react';

export default function ResidentDashboardPage() {
  const { user } = useAuth();
  const [buildingInfo, setBuildingInfo] = useState(user?.assignedBuilding || null);
  const [meters, setMeters] = useState([]);
  const [readings, setReadings] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('All');
  const [historyMeterFilter, setHistoryMeterFilter] = useState('All');
  const [socketConnected, setSocketConnected] = useState(false);
  const [lastLiveTickAt, setLastLiveTickAt] = useState(null);

  const selectedBuildingId = useMemo(
    () => String(user?.assignedBuilding?._id || user?.assignedBuilding || ''),
    [user]
  );

  const fetchResidentData = useCallback(async () => {
    try {
      setLoading(true);
      const [bRes, mRes, rRes, aRes] = await Promise.all([
        api.get('/buildings', { params: { limit: 100 } }),
        api.get('/meters', { params: { limit: 200 } }),
        api.get('/readings', { params: { limit: 100 } }),
        api.get('/alerts'),
      ]);

      if (bRes.data?.success && Array.isArray(bRes.data.data) && bRes.data.data.length > 0) {
        setBuildingInfo(bRes.data.data[0]);
      }
      if (mRes.data?.success) {
        setMeters(mRes.data.data || []);
      }
      if (rRes.data?.success) {
        setReadings(rRes.data.data || []);
      }
      if (aRes.data?.success) {
        setAlerts(aRes.data.data || []);
      }
    } catch (err) {
      console.error('Error fetching resident dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResidentData();
  }, [fetchResidentData]);

  // Real-time Socket.IO subscription (with HTTP polling fallback on serverless)
  useEffect(() => {
    if (!selectedBuildingId) return undefined;

    if (IS_SERVERLESS_BACKEND) {
      setSocketConnected(true);
      const poll = setInterval(() => {
        fetchResidentData();
        setLastLiveTickAt(new Date());
      }, 6000);
      return () => clearInterval(poll);
    }

    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 2,
      timeout: 3000,
    });

    socket.on('connect', () => {
      setSocketConnected(true);
      socket.emit('join-building', selectedBuildingId);
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
    });

    const handleLiveTick = (tick) => {
      const tickBuildingId = String(tick.buildingId?._id || tick.buildingId || '');
      if (tickBuildingId && tickBuildingId !== selectedBuildingId) return;

      setLastLiveTickAt(new Date());

      // Update meter card live
      setMeters((prev) =>
        prev.map((m) =>
          m.meterId === tick.meterId
            ? {
                ...m,
                lastReading: {
                  value: tick.readingValue,
                  timestamp: tick.timestamp,
                },
              }
            : m
        )
      );

      // Prepend live reading to history
      const liveReadingRow = {
        _id: `live-${tick.meterId}-${Date.now()}`,
        meterId: tick.meterId,
        meterType: tick.meterType,
        readingValue: tick.readingValue,
        previousReading: tick.previousReading ?? null,
        calculatedConsumption: tick.consumptionDelta ?? 0,
        unitOfMeasurement: tick.unit,
        dateTime: tick.timestamp || new Date().toISOString(),
        isSpike: Boolean(tick.isSpike),
        meter: { name: tick.meterName },
      };

      setReadings((prev) => [liveReadingRow, ...prev.slice(0, 99)]);

      if (tick.alert) {
        setAlerts((prev) => [tick.alert, ...prev]);
      }
    };

    const handleMeterSync = (meterObj) => {
      const mBuildingId = String(meterObj?.building?._id || meterObj?.building || '');
      if (mBuildingId === selectedBuildingId) {
        fetchResidentData();
      }
    };

    socket.on('building-telemetry', handleLiveTick);
    socket.on('telemetry-tick', handleLiveTick);
    socket.on('meter-created', handleMeterSync);
    socket.on('meter-updated', handleMeterSync);

    return () => {
      socket.disconnect();
    };
  }, [selectedBuildingId, fetchResidentData]);

  // Map each meter's latest reading & active alert status
  const latestReadingByMeter = useMemo(() => {
    const map = new Map();
    for (const r of readings) {
      if (!map.has(r.meterId)) {
        map.set(r.meterId, r);
      }
    }
    return map;
  }, [readings]);

  const activeAlertMeterIds = useMemo(() => {
    const set = new Set();
    for (const a of alerts) {
      if (a.status !== 'Resolved' && a.meter?.meterId) {
        set.add(a.meter.meterId);
      }
    }
    return set;
  }, [alerts]);

  const enrichedMeters = useMemo(() => {
    return meters.map((m) => {
      const latest = latestReadingByMeter.get(m.meterId);
      const latestVal = m.lastReading?.value ?? latest?.readingValue ?? 0;
      const previousVal =
        latest?.previousReading !== undefined && latest?.previousReading !== null
          ? latest.previousReading
          : null;
      const consumption =
        latest?.calculatedConsumption !== undefined && latest?.calculatedConsumption !== null
          ? latest.calculatedConsumption
          : 0;
      const readingTime = latest?.dateTime || m.lastReading?.timestamp || m.updatedAt;
      const hasAlert = Boolean(latest?.isSpike) || activeAlertMeterIds.has(m.meterId);

      return {
        ...m,
        buildingName: m.building?.name || buildingInfo?.name || 'Assigned Building',
        latestReadingVal: latestVal,
        previousReadingVal: previousVal,
        currentConsumption: consumption,
        readingTime,
        meterStatus: hasAlert ? 'Alert' : 'Normal',
      };
    });
  }, [meters, latestReadingByMeter, activeAlertMeterIds, buildingInfo]);

  const filteredMeters = useMemo(() => {
    if (typeFilter === 'All') return enrichedMeters;
    return enrichedMeters.filter((m) => m.meterType === typeFilter);
  }, [enrichedMeters, typeFilter]);

  const filteredHistory = useMemo(() => {
    if (historyMeterFilter === 'All') return readings;
    return readings.filter((r) => r.meterId === historyMeterFilter);
  }, [readings, historyMeterFilter]);

  const totalElectricity = useMemo(
    () =>
      readings
        .filter((r) => r.meterType === 'Electricity')
        .reduce((acc, r) => acc + Number(r.calculatedConsumption || 0), 0),
    [readings]
  );

  const totalWater = useMemo(
    () =>
      readings
        .filter((r) => r.meterType === 'Water')
        .reduce((acc, r) => acc + Number(r.calculatedConsumption || 0), 0),
    [readings]
  );

  const elecCount = meters.filter((m) => m.meterType === 'Electricity').length;
  const waterCount = meters.filter((m) => m.meterType === 'Water').length;
  const unresolvedAlertsCount = alerts.filter((a) => a.status !== 'Resolved').length;

  const buildingDisplayName = buildingInfo?.name || 'Selected Building';
  const buildingCode = buildingInfo?.code || '';

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${buildingDisplayName} — Resident Telemetry`}
        description="Real-time electricity & water meter visibility for your selected campus building."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300">
              <Building2 className="h-3.5 w-3.5" />
              <span>
                {buildingDisplayName}
                {buildingCode ? ` (${buildingCode})` : ''}
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-400">
              <span
                className={`h-2 w-2 rounded-full ${
                  socketConnected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'
                }`}
              />
              <span className="font-mono text-[11px]">
                {socketConnected ? 'Live Socket Connected' : 'Reconnecting...'}
              </span>
            </div>

            <button
              onClick={fetchResidentData}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#131E36] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/40 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        }
      />

      {/* Selected Building Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Building Electricity Logged"
          value={`${totalElectricity.toLocaleString(undefined, { maximumFractionDigits: 1 })} kWh`}
          subtitle={`${elecCount} Electricity meter(s)`}
          icon={Zap}
          color="amber"
        />
        <StatCard
          title="Building Water Logged"
          value={`${totalWater.toLocaleString(undefined, { maximumFractionDigits: 1 })} L`}
          subtitle={`${waterCount} Water meter(s)`}
          icon={Droplets}
          color="cyan"
        />
        <StatCard
          title="Active Building Meters"
          value={meters.length}
          subtitle={buildingCode ? `Zone ${buildingCode}` : 'Assigned Building'}
          icon={Radio}
          color="emerald"
        />
        <StatCard
          title="Building Alert Status"
          value={unresolvedAlertsCount > 0 ? `${unresolvedAlertsCount} Active` : 'Normal'}
          subtitle={
            lastLiveTickAt
              ? `Live tick at ${lastLiveTickAt.toLocaleTimeString()}`
              : 'Threshold monitoring active'
          }
          icon={unresolvedAlertsCount > 0 ? AlertTriangle : CheckCircle2}
          color={unresolvedAlertsCount > 0 ? 'rose' : 'emerald'}
        />
      </div>

      {/* Meters List for Selected Building */}
      <Card
        title={`Installed Meters — ${buildingDisplayName}`}
        subtitle="All electricity & water meters added by Admin to your selected building"
        action={
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#09101E] p-1 text-xs">
            {['All', 'Electricity', 'Water'].map((tab) => (
              <button
                key={tab}
                onClick={() => setTypeFilter(tab)}
                className={`rounded-lg px-3 py-1.5 font-semibold transition-colors cursor-pointer ${
                  typeFilter === tab
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        }
      >
        {loading && meters.length === 0 ? (
          <div className="py-14 flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-3 border-emerald-500 border-t-transparent" />
          </div>
        ) : filteredMeters.length === 0 ? (
          <div className="py-14 text-center">
            <Activity className="mx-auto h-10 w-10 text-slate-600 mb-3" />
            <p className="text-sm font-semibold text-slate-300">
              No meters available for {buildingDisplayName}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Meters added by Admin to this building will automatically appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredMeters.map((m) => {
              const isElec = m.meterType === 'Electricity';
              const isAlert = m.meterStatus === 'Alert';

              return (
                <div
                  key={m._id}
                  className={`rounded-2xl border p-5 transition-all bg-[#09101E]/85 ${
                    isAlert
                      ? 'border-rose-500/40 shadow-lg shadow-rose-500/5'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                          isElec
                            ? 'border-amber-500/30 bg-amber-500/15 text-amber-400'
                            : 'border-cyan-500/30 bg-cyan-500/15 text-cyan-400'
                        }`}
                      >
                        {isElec ? <Zap className="h-4 w-4" /> : <Droplets className="h-4 w-4" />}
                      </div>
                      <div className="min-w-0">
                        <h4 className="truncate text-sm font-bold text-white">{m.name}</h4>
                        <span className="font-mono text-[11px] text-slate-400">{m.meterId}</span>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold border ${
                        isAlert
                          ? 'border-rose-500/40 bg-rose-500/15 text-rose-400'
                          : 'border-emerald-500/35 bg-emerald-500/15 text-emerald-400'
                      }`}
                    >
                      {isAlert ? (
                        <AlertTriangle className="h-3 w-3" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3" />
                      )}
                      {m.meterStatus}
                    </span>
                  </div>

                  <div className="mt-4 rounded-xl border border-slate-800/90 bg-[#0D1526] p-3.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Latest Reading
                    </span>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-2xl font-black font-mono text-white tabular-nums">
                        {Number(m.latestReadingVal || 0).toLocaleString()}
                      </span>
                      <span
                        className={`text-xs font-bold ${
                          isElec ? 'text-amber-400' : 'text-cyan-400'
                        }`}
                      >
                        {m.unitOfMeasurement}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3.5 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>Building:</span>
                      <span className="font-semibold text-slate-200 truncate max-w-44">
                        {m.buildingName}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Meter Type:</span>
                      <span className="font-semibold text-slate-200">{m.meterType}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Previous Reading:</span>
                      <span className="font-mono text-slate-300 tabular-nums">
                        {m.previousReadingVal !== null
                          ? `${Number(m.previousReadingVal).toLocaleString()} ${m.unitOfMeasurement}`
                          : '—'}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Current Consumption:</span>
                      <span className="font-mono font-bold text-emerald-400 tabular-nums">
                        +{Number(m.currentConsumption || 0).toLocaleString()} {m.unitOfMeasurement}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-slate-400 pt-1.5 border-t border-slate-800/80">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Updated:
                      </span>
                      <span className="font-mono text-[11px] text-slate-300">
                        {m.readingTime ? new Date(m.readingTime).toLocaleString() : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Reading History Table for Selected Building */}
      <Card
        title={`Reading History — ${buildingDisplayName}`}
        subtitle="Chronological telemetry log for meters in your selected building"
        action={
          <select
            value={historyMeterFilter}
            onChange={(e) => setHistoryMeterFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-[#131E36] px-3 py-1.5 text-xs font-semibold text-slate-200"
          >
            <option value="All">All Building Meters</option>
            {meters.map((m) => (
              <option key={m._id} value={m.meterId}>
                {m.meterId} — {m.name}
              </option>
            ))}
          </select>
        }
      >
        {filteredHistory.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            No reading history recorded yet for {buildingDisplayName}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-[#09101E] text-slate-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Meter</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Previous</th>
                  <th className="py-3 px-4">Latest Reading</th>
                  <th className="py-3 px-4">Consumption</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300">
                {filteredHistory.slice(0, 30).map((r) => (
                  <tr key={r._id} className="hover:bg-[#131E36]/60 transition-colors">
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-white block">{r.meterId}</span>
                      <span className="text-[11px] text-slate-400">{r.meter?.name || '-'}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold border ${
                          r.meterType === 'Electricity'
                            ? 'bg-amber-500/15 text-amber-400 border-amber-500/25'
                            : 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25'
                        }`}
                      >
                        {r.meterType}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400 tabular-nums">
                      {r.previousReading !== undefined && r.previousReading !== null
                        ? `${Number(r.previousReading).toLocaleString()} ${r.unitOfMeasurement}`
                        : '—'}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-white tabular-nums">
                      {Number(r.readingValue || 0).toLocaleString()} {r.unitOfMeasurement}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-400 tabular-nums">
                      +{Number(r.calculatedConsumption || 0).toLocaleString()} {r.unitOfMeasurement}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                      {r.dateTime ? new Date(r.dateTime).toLocaleString() : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {r.isSpike ? (
                        <span className="rounded-md bg-rose-500/20 border border-rose-500/40 px-2 py-0.5 text-[10px] font-extrabold text-rose-400">
                          Alert
                        </span>
                      ) : (
                        <span className="rounded-md bg-emerald-500/20 border border-emerald-500/35 px-2 py-0.5 text-[10px] font-extrabold text-emerald-400">
                          Normal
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
  );
}
