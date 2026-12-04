import React, { useState, useEffect } from 'react';
import { PageHeader, Card, StatusBadge, SkeletonGrid } from '../components/ui/Cards';
import ModalPortal from '../components/ui/ModalPortal';
import api, { SOCKET_URL, IS_SERVERLESS_BACKEND } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import { Droplets, Plus, RefreshCw, Edit2, PowerOff, CheckCircle2 } from 'lucide-react';

export default function WaterMetersPage() {
  const { isAdmin, isFacilityManager } = useAuth();
  const [meters, setMeters] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [floors, setFloors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMeter, setEditingMeter] = useState(null);
  const [notification, setNotification] = useState(null);

  const [formData, setFormData] = useState({
    meterId: '',
    name: '',
    building: '',
    floor: '',
    thresholdLimit: 4500,
    initialReading: 0,
    model: 'Ultrasonic Flow TUF-2000',
    communicationProtocol: 'Pulse',
    status: 'Active',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [mRes, bRes, fRes] = await Promise.all([
        api.get('/meters?meterType=Water'),
        api.get('/buildings'),
        api.get('/floors'),
      ]);
      if (mRes.data?.success) setMeters(mRes.data.data);
      if (bRes.data?.success) setBuildings(bRes.data.data);
      if (fRes.data?.success) setFloors(fRes.data.data);

      if (bRes.data?.data?.length > 0) {
        setFormData((prev) => ({ ...prev, building: bRes.data.data[0]._id }));
      }
    } catch (err) {
      console.error('Failed to load water meters:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    if (IS_SERVERLESS_BACKEND) {
      const poll = setInterval(async () => {
        try {
          const mRes = await api.get('/meters?meterType=Water');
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
      if (tick.meterType !== 'Water') return;
      setMeters((prev) =>
        prev.map((m) =>
          m.meterId === tick.meterId
            ? {
                ...m,
                lastReading: { value: tick.readingValue, timestamp: tick.timestamp },
              }
            : m
        )
      );
    });

    return () => socket.disconnect();
  }, []);

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const openAddModal = () => {
    setEditingMeter(null);
    setFormData({
      meterId: `WM-${Math.floor(200 + Math.random() * 800)}`,
      name: 'Hostel Tank Flow Meter',
      building: buildings[0]?._id || '',
      floor: floors[0]?._id || '',
      thresholdLimit: 5000,
      initialReading: 0,
      model: 'Ultrasonic Flow TUF-2000',
      communicationProtocol: 'Pulse',
      status: 'Active',
    });
    setShowModal(true);
  };

  const openEditModal = (meter) => {
    setEditingMeter(meter);
    setFormData({
      meterId: meter.meterId,
      name: meter.name,
      building: meter.building?._id || meter.building,
      floor: meter.floor?._id || meter.floor || '',
      thresholdLimit: meter.thresholdLimit || 5000,
      initialReading: meter.lastReading?.value ?? 0,
      model: meter.model || 'Ultrasonic Sensor',
      communicationProtocol: meter.communicationProtocol || 'Pulse',
      status: meter.status || 'Active',
    });
    setShowModal(true);
  };

  const handleToggleDeactivate = async (meter) => {
    const newStatus = meter.status === 'Active' ? 'Offline' : 'Active';
    try {
      await api.put(`/meters/${meter._id}`, { status: newStatus });
      showToast(`Water meter ${meter.meterId} marked as ${newStatus}.`);
      loadData();
    } catch {
      alert('Failed to update meter status');
    }
  };

  const handleSaveMeter = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        meterType: 'Water',
        unitOfMeasurement: 'Liters',
        thresholdLimit: Number(formData.thresholdLimit),
        initialReading: Number(formData.initialReading || 0),
      };

      if (editingMeter) {
        await api.put(`/meters/${editingMeter._id}`, payload);
        showToast('Water meter updated successfully!');
      } else {
        await api.post('/meters', payload);
        showToast('Water meter registered successfully!');
      }

      setShowModal(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Operation failed');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart Water Flow Meters"
        description="Ultrasonic and electromagnetic flow sensors monitoring campus water intake and leakages (MongoDB Connected)."
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0D1526] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-slate-700 hover:bg-[#131E36] cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            {(isAdmin || isFacilityManager) && (
              <button
                onClick={openAddModal}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-sky-400 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Register Water Meter</span>
              </button>
            )}
          </div>
        }
      />

      {notification && (
        <div className="flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/15 p-3 text-xs font-bold text-cyan-300">
          <CheckCircle2 className="h-4 w-4 text-cyan-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* Grid of Water Meters */}
      {loading ? (
        <SkeletonGrid count={6} />
      ) : meters.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-[#0D1526]/60 p-12 text-center text-slate-400 text-xs">
          No water meters found. Click "Register Water Meter" to add one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {meters.map((meter) => (
            <Card key={meter._id} className="relative overflow-hidden hover:border-cyan-500/40">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
                    <Droplets className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-white text-sm truncate">{meter.name}</h4>
                    <span className="font-mono text-[11px] text-slate-400 font-bold">{meter.meterId}</span>
                  </div>
                </div>
                <StatusBadge status={meter.status} />
              </div>

              <div className="mt-5 rounded-xl border border-cyan-500/20 bg-[#09101E] p-3.5">
                <span className="text-[10px] font-semibold text-cyan-400 uppercase tracking-wider">
                  Total Volume Dispensed
                </span>
                <p className="text-xl font-extrabold font-mono text-white mt-1 tabular-nums">
                  {meter.lastReading?.value?.toLocaleString() || 0}{' '}
                  <span className="text-xs font-semibold text-cyan-400">Liters</span>
                </p>
              </div>

              <div className="mt-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Assigned Building:</span>
                  <span className="font-semibold text-slate-200">{meter.building?.name || 'Main Campus'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Assigned Floor:</span>
                  <span className="font-medium text-slate-300">{meter.floor?.floorName || 'General Flow'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Leakage Threshold Limit:</span>
                  <span className="font-mono font-bold text-cyan-400">{meter.thresholdLimit?.toLocaleString()} L</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Interface Protocol:</span>
                  <span className="font-mono text-cyan-300 bg-cyan-500/15 border border-cyan-500/25 px-2 py-0.5 rounded font-bold text-[11px]">
                    {meter.communicationProtocol}
                  </span>
                </div>
              </div>

              {(isAdmin || isFacilityManager) && (
                <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                  <button
                    onClick={() => openEditModal(meter)}
                    className="flex items-center gap-1.5 font-semibold text-cyan-400 hover:text-cyan-300 cursor-pointer"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    <span>Edit Config</span>
                  </button>
                  <button
                    onClick={() => handleToggleDeactivate(meter)}
                    className={`flex items-center gap-1.5 font-semibold cursor-pointer ${
                      meter.status === 'Active' ? 'text-rose-400 hover:text-rose-300' : 'text-emerald-400 hover:text-emerald-300'
                    }`}
                  >
                    <PowerOff className="h-3.5 w-3.5" />
                    <span>{meter.status === 'Active' ? 'Deactivate' : 'Activate'}</span>
                  </button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Meter Modal */}
      {showModal && (
        <ModalPortal onClose={() => setShowModal(false)}>
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-800 bg-[#0D1526] p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white">
              {editingMeter ? 'Edit Water Meter' : 'Register New Water Flow Meter'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">Configure flow sensor node and leakage threshold trigger.</p>

            <form onSubmit={handleSaveMeter} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300">Meter ID</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingMeter}
                    value={formData.meterId}
                    onChange={(e) => setFormData({ ...formData, meterId: e.target.value })}
                    placeholder="e.g. WM-205"
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm font-mono uppercase text-white disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300">Meter Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Borewell Pump 2"
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-300">Assign to Building</label>
                <select
                  required
                  value={formData.building}
                  onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                >
                  {buildings.map((b) => (
                    <option key={b._id} value={b._id}>{b.name} ({b.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300">Assign to Floor (Optional)</label>
                <select
                  value={formData.floor}
                  onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                >
                  <option value="">-- No specific floor --</option>
                  {floors.map((f) => (
                    <option key={f._id} value={f._id}>{f.floorName} ({f.building?.name || 'Building'})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300">Leakage Threshold (Liters)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.thresholdLimit}
                    onChange={(e) => setFormData({ ...formData, thresholdLimit: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm font-mono font-bold text-cyan-400"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300">Sensor Protocol</label>
                  <select
                    value={formData.communicationProtocol}
                    onChange={(e) => setFormData({ ...formData, communicationProtocol: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                  >
                    <option value="Pulse">Digital Pulse (Reed)</option>
                    <option value="Modbus">Modbus RS485</option>
                    <option value="LoRaWAN">LoRaWAN Long Range</option>
                    <option value="MQTT">MQTT Broker</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-300">
                  {editingMeter ? 'Current Meter Reading (Liters)' : 'Initial Meter Reading (Liters)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={formData.initialReading}
                  onChange={(e) => setFormData({ ...formData, initialReading: e.target.value })}
                  placeholder="e.g. 0 or 10000"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm font-mono font-bold text-cyan-400"
                />
              </div>

              <div className="mt-5 flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2 text-xs font-bold text-slate-950 hover:from-cyan-400 hover:to-sky-400 cursor-pointer"
                >
                  {editingMeter ? 'Update Meter' : 'Save Meter'}
                </button>
              </div>
            </form>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}
