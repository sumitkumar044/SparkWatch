import React, { useState, useEffect } from 'react';
import { PageHeader } from '../components/ui/Cards';
import ModalPortal from '../components/ui/ModalPortal';
import api, { SOCKET_URL, IS_SERVERLESS_BACKEND } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import {
  Plus,
  Upload,
  Download,
  Search,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  Zap,
  Droplets,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

export default function ReadingManagementPage() {
  const { isAdmin, isFacilityManager } = useAuth();
  const [readings, setReadings] = useState([]);
  const [meters, setMeters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [notification, setNotification] = useState(null);
  const [csvSummary, setCsvSummary] = useState(null);

  const [formData, setFormData] = useState({
    meterId: '',
    readingValue: '',
    dateTime: new Date().toISOString().slice(0, 16),
    voltage: 415,
    current: 45,
    powerFactor: 0.95,
    flowRate: 120,
    pressure: 3.0,
  });

  const [formError, setFormError] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [rRes, mRes] = await Promise.all([
        api.get('/readings?limit=50'),
        api.get('/meters'),
      ]);
      if (rRes.data?.success) setReadings(rRes.data.data);
      if (mRes.data?.success) {
        setMeters(mRes.data.data);
        if (mRes.data.data.length > 0) {
          setFormData((prev) => ({ ...prev, meterId: mRes.data.data[0].meterId }));
        }
      }
    } catch (err) {
      console.error('Failed to load readings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    if (IS_SERVERLESS_BACKEND) {
      const poll = setInterval(async () => {
        try {
          const [rRes, mRes] = await Promise.all([
            api.get('/readings?limit=50'),
            api.get('/meters'),
          ]);
          if (rRes.data?.success) setReadings(rRes.data.data);
          if (mRes.data?.success) setMeters(mRes.data.data);
        } catch {
          // Ignore background refresh error
        }
      }, 6000);
      return () => clearInterval(poll);
    }

    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 2,
      timeout: 3000,
    });

    socket.on('telemetry-tick', (tick) => {
      setMeters((prev) =>
        prev.map((m) =>
          m.meterId === tick.meterId
            ? { ...m, lastReading: { value: tick.readingValue, timestamp: tick.timestamp } }
            : m
        )
      );
      setReadings((prev) => [
        {
          _id: `live-${tick.meterId}-${Date.now()}-${Math.random()}`,
          meterId: tick.meterId,
          meter: { name: tick.meterName },
          meterType: tick.meterType,
          readingValue: tick.readingValue,
          previousReading: Math.max(0, tick.readingValue - tick.consumptionDelta),
          calculatedConsumption: tick.consumptionDelta,
          unitOfMeasurement: tick.unit,
          dateTime: tick.timestamp,
          isSpike: tick.isSpike,
        },
        ...prev.slice(0, 49),
      ]);
    });

    return () => socket.disconnect();
  }, []);

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  const handleCreateReading = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      const selectedMeter = meters.find((m) => m.meterId === formData.meterId.toUpperCase());
      const telemetry = {};
      if (selectedMeter?.meterType === 'Electricity') {
        telemetry.voltage = Number(formData.voltage);
        telemetry.current = Number(formData.current);
        telemetry.powerFactor = Number(formData.powerFactor);
      } else {
        telemetry.flowRate = Number(formData.flowRate);
        telemetry.pressure = Number(formData.pressure);
      }

      const res = await api.post('/readings', {
        meterId: formData.meterId,
        readingValue: Number(formData.readingValue),
        dateTime: formData.dateTime,
        telemetry,
      });

      if (res.data?.success) {
        if (res.data.data?.triggeredAlert) {
          showToast('Reading recorded! Alert generated: Consumption exceeded threshold.');
        } else {
          showToast(
            `Reading recorded successfully! Consumption: ${res.data.data.reading.calculatedConsumption} ${res.data.data.reading.unitOfMeasurement}`
          );
        }
        setShowAddModal(false);
        loadData();
      }
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'Failed to record reading');
    }
  };

  // Download Dynamic Sample CSV Template based on current meters in DB
  const handleDownloadTemplate = () => {
    let csvContent = 'meterId,readingValue,dateTime,voltage,current,powerFactor,flowRate,pressure\n';

    if (meters && meters.length > 0) {
      meters.forEach((m) => {
        const nextVal = (m.lastReading?.value || 100) + 50;
        const nowIso = new Date().toISOString().slice(0, 19);
        if (m.meterType === 'Electricity') {
          csvContent += `${m.meterId},${nextVal},${nowIso},415,62,0.96,,\n`;
        } else {
          csvContent += `${m.meterId},${nextVal},${nowIso},,,,180,3.2\n`;
        }
      });
    } else {
      csvContent += 'EM-101,84800,2026-11-29T18:00:00,415,64,0.96,,\n';
      csvContent += 'WM-201,900500,2026-11-29T18:00:00,,,,175,3.2\n';
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'sparkwatch_meter_readings_sample.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV File parser and upload
  const handleCsvFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result;
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length <= 1) {
          alert('CSV file appears empty or missing rows.');
          return;
        }

        const headers = lines[0].split(',').map((h) => h.trim().replace(/^["']|["']$/g, ''));
        const rows = [];

        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map((v) => v.trim().replace(/^["']|["']$/g, ''));
          if (values.length >= 2 && values[0]) {
            const rowObj = {};
            headers.forEach((h, idx) => {
              if (h) rowObj[h] = values[idx] || '';
            });
            rows.push(rowObj);
          }
        }

        const res = await api.post('/readings/import-csv', { rows });
        if (res.data?.success) {
          setCsvSummary(res.data.data);
          showToast(res.data.message);
          await loadData();
        }
      } catch (err) {
        alert(err.response?.data?.message || err.message || 'CSV Import failed');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const filteredReadings = readings.filter((r) => {
    const matchesSearch =
      r.meterId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.meter?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'All' || r.meterType === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Meter Readings & CSV Ingestion Ledger"
        description="Validated meter cumulative readings, delta consumption calculations, spike detection and bulk CSV imports (MongoDB Connected)."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={loadData}
              className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0D1526] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-slate-700 hover:bg-[#131E36] cursor-pointer"
              title="Refresh readings table"
            >
              <RefreshCw className={`h-4 w-4 text-emerald-400 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Table</span>
            </button>
            <button
              onClick={handleDownloadTemplate}
              className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0D1526] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/40 hover:bg-[#131E36] cursor-pointer"
            >
              <Download className="h-4 w-4 text-emerald-400" />
              <span>Sample CSV Template</span>
            </button>
            {(isAdmin || isFacilityManager) && (
              <>
                <button
                  onClick={() => {
                    setCsvSummary(null);
                    setShowCsvModal(true);
                  }}
                  className="flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                >
                  <Upload className="h-4 w-4" />
                  <span>Import CSV File</span>
                </button>
                <button
                  onClick={() => {
                    setFormError('');
                    setShowAddModal(true);
                  }}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Reading Manually</span>
                </button>
              </>
            )}
          </div>
        }
      />

      {notification && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 p-3 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-800/85 bg-[#0D1526] p-4 shadow-lg">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by meter ID or meter name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-[#131E36]/80 py-2 pl-10 pr-4 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-emerald-500/60 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto text-xs">
          {['All', 'Electricity', 'Water'].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`rounded-xl px-3.5 py-1.5 font-semibold transition-all cursor-pointer ${
                selectedType === type
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'bg-[#131E36] text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Readings Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800/85 bg-[#0D1526] shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-[#09101E] text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-6 py-3.5 font-semibold">Meter ID & Name</th>
                <th className="px-6 py-3.5 font-semibold">Type</th>
                <th className="px-6 py-3.5 font-semibold">Registered Value</th>
                <th className="px-6 py-3.5 font-semibold">Prev Reading</th>
                <th className="px-6 py-3.5 font-semibold">Calculated Consumption</th>
                <th className="px-6 py-3.5 font-semibold">Date & Time</th>
                <th className="px-6 py-3.5 font-semibold">Status / Spike</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">Loading readings...</td>
                </tr>
              ) : filteredReadings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">No readings found in database.</td>
                </tr>
              ) : (
                filteredReadings.map((r) => (
                  <tr key={r._id} className="hover:bg-[#131E36]/60 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-white block">{r.meterId}</span>
                      <span className="text-[11px] text-slate-400">{r.meter?.name || 'Smart Meter'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          r.meterType === 'Electricity'
                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25'
                            : 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25'
                        }`}
                      >
                        {r.meterType === 'Electricity' ? (
                          <Zap className="h-3 w-3" />
                        ) : (
                          <Droplets className="h-3 w-3" />
                        )}
                        {r.meterType}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-white tabular-nums">
                      {r.readingValue?.toLocaleString()} {r.unitOfMeasurement}
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-400 tabular-nums">
                      {r.previousReading?.toLocaleString() || 0} {r.unitOfMeasurement}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-emerald-400 text-sm tabular-nums">
                        +{r.calculatedConsumption} {r.unitOfMeasurement}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-[11px] text-slate-400">
                      {new Date(r.dateTime).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      {r.isSpike ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-400 border border-rose-500/30">
                          <AlertTriangle className="h-3 w-3" />
                          <span>Spike Detected</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400 border border-emerald-500/30">
                          <span>Normal</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Reading Modal */}
      {showAddModal && (
        <ModalPortal onClose={() => setShowAddModal(false)}>
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-800 bg-[#0D1526] p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Add Meter Reading Manually</h3>
            <p className="text-xs text-slate-400 mt-1">Validation automatically prevents decreasing or negative values.</p>

            {formError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-rose-500/15 p-2.5 text-xs text-rose-300 border border-rose-500/35">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateReading} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="font-semibold text-slate-300">Select Meter</label>
                <select
                  required
                  value={formData.meterId}
                  onChange={(e) => setFormData({ ...formData, meterId: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm font-mono text-white"
                >
                  {meters.map((m) => (
                    <option key={m._id} value={m.meterId}>
                      {m.meterId} - {m.name} ({m.meterType}) [Last: {m.lastReading?.value || 0} {m.unitOfMeasurement}]
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300">
                  New Cumulative Reading Value (must be &ge; previous reading)
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={formData.readingValue}
                  onChange={(e) => setFormData({ ...formData, readingValue: e.target.value })}
                  placeholder="e.g. 84800"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm font-mono font-bold text-white"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-300">Reading Timestamp</label>
                <input
                  type="datetime-local"
                  required
                  value={formData.dateTime}
                  onChange={(e) => setFormData({ ...formData, dateTime: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm font-mono text-white"
                />
              </div>

              <div className="mt-5 flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 cursor-pointer"
                >
                  Record & Calculate
                </button>
              </div>
            </form>
          </div>
        </ModalPortal>
      )}

      {/* CSV Import Modal */}
      {showCsvModal && (
        <ModalPortal onClose={() => setShowCsvModal(false)}>
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-800 bg-[#0D1526] p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Bulk Import Meter Readings via CSV</h3>
            <p className="text-xs text-slate-400 mt-1">
              Upload a CSV file with columns: <code className="text-emerald-400">meterId, readingValue, dateTime</code>
            </p>

            <div className="mt-4 rounded-xl border-2 border-dashed border-slate-700 bg-[#09101E] p-6 text-center hover:border-emerald-500/40 transition-colors">
              <FileSpreadsheet className="mx-auto h-8 w-8 text-emerald-400 mb-2" />
              <p className="text-xs font-semibold text-slate-200">Choose your CSV file</p>
              <input
                type="file"
                accept=".csv"
                onChange={handleCsvFileUpload}
                className="mt-3 text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-500/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-emerald-300 hover:file:bg-emerald-500/30 cursor-pointer"
              />
            </div>

            {csvSummary && (
              <div className="mt-4 rounded-xl border border-slate-800 bg-[#09101E] p-3.5 text-xs">
                <h4 className="font-bold text-white">Import Summary:</h4>
                <p className="mt-1 text-emerald-400 font-semibold">
                  ✅ Successfully imported: {csvSummary.successCount} rows
                </p>
                {csvSummary.failedCount > 0 && (
                  <div className="mt-2 text-rose-400">
                    <p className="font-semibold">⚠️ Failed rows ({csvSummary.failedCount}):</p>
                    <ul className="mt-1 list-disc list-inside space-y-0.5 text-[11px]">
                      {csvSummary.errors.map((err, i) => (
                        <li key={i}>Row {err.row} ({err.meterId}): {err.reason}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowCsvModal(false)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}
