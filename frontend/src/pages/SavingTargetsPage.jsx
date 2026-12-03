import React, { useState, useEffect } from 'react';
import { PageHeader, Card, SkeletonGrid } from '../components/ui/Cards';
import ModalPortal from '../components/ui/ModalPortal';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, CheckCircle2 } from 'lucide-react';

export default function SavingTargetsPage() {
  const { isAdmin, isFacilityManager } = useAuth();
  const [targets, setTargets] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [notification, setNotification] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Electricity',
    targetReductionPercentage: 15,
    currentProgressPercentage: 10,
    deadline: '2026-12-31',
    estimatedFinancialSaving: '₹3,50,000',
    status: 'On Track',
    building: '',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [tRes, bRes] = await Promise.all([
        api.get('/targets'),
        api.get('/buildings'),
      ]);
      if (tRes.data?.success) setTargets(tRes.data.data);
      if (bRes.data?.success) setBuildings(bRes.data.data);
    } catch (err) {
      console.error('Failed to load targets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleCreateTarget = async (e) => {
    e.preventDefault();
    try {
      await api.post('/targets', {
        ...formData,
        targetReductionPercentage: Number(formData.targetReductionPercentage),
        currentProgressPercentage: Number(formData.currentProgressPercentage),
        building: formData.building || null,
      });
      showToast('New saving target created successfully!');
      setShowModal(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Target creation failed');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campus Sustainability & Saving Targets"
        description="Institutional reduction goals for power consumption, peak load throttling and water conservation (MongoDB Connected)."
        actions={
          (isAdmin || isFacilityManager) && (
            <button
              onClick={() => {
                setFormData({
                  title: 'Hostel Night Standby Load Reduction',
                  category: 'Electricity',
                  targetReductionPercentage: 18,
                  currentProgressPercentage: 12,
                  deadline: '2026-12-31',
                  estimatedFinancialSaving: '₹2,80,000',
                  status: 'On Track',
                  building: buildings[0]?._id || '',
                });
                setShowModal(true);
              }}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Create New Target</span>
            </button>
          )
        }
      />

      {notification && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 p-3 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{notification}</span>
        </div>
      )}

      {loading ? (
        <SkeletonGrid count={4} />
      ) : targets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-[#0D1526]/60 p-12 text-center text-slate-400 text-xs">
          No active saving targets found. Click "Create New Target" to define one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {targets.map((tgt) => {
            const progress = Math.min(
              100,
              Math.round((tgt.currentProgressPercentage / (tgt.targetReductionPercentage || 1)) * 100)
            );

            return (
              <Card key={tgt._id} className="relative overflow-hidden hover:border-emerald-500/40">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400">
                      {tgt.category}
                    </span>
                    <h3 className="mt-2.5 text-base font-bold text-white">{tgt.title}</h3>
                    <span className="text-xs font-mono text-slate-400 mt-0.5 inline-block">
                      Target Deadline: {new Date(tgt.deadline).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-2xl font-black font-mono text-emerald-400 tabular-nums">
                      {tgt.currentProgressPercentage}%
                    </span>
                    <span className="block text-[11px] font-semibold text-slate-400 font-mono">
                      of {tgt.targetReductionPercentage}% Goal
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-5">
                  <div className="flex justify-between text-xs font-semibold text-slate-300 mb-2">
                    <span>Progress to Target</span>
                    <span className="font-mono text-emerald-400">{progress}% Achieved</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                  <span className="font-mono font-bold text-slate-200">{tgt.estimatedFinancialSaving}</span>
                  <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 font-semibold text-emerald-400">
                    {tgt.status}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Target Modal */}
      {showModal && (
        <ModalPortal onClose={() => setShowModal(false)}>
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-800 bg-[#0D1526] p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Define Campus Conservation Goal</h3>
            <p className="text-xs text-slate-400 mt-1">Set target percentage reduction and projected financial savings.</p>

            <form onSubmit={handleCreateTarget} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-300">Target Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Night HVAC load optimization"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                  >
                    <option value="Electricity">Electricity</option>
                    <option value="Water">Water</option>
                    <option value="Energy Efficiency">Energy Efficiency</option>
                    <option value="Carbon Reduction">Carbon Reduction</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-300">Assign Building</label>
                  <select
                    value={formData.building}
                    onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                  >
                    <option value="">Campus-Wide (All)</option>
                    {buildings.map((b) => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300">Target Reduction (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={formData.targetReductionPercentage}
                    onChange={(e) => setFormData({ ...formData, targetReductionPercentage: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm font-mono font-bold text-emerald-400"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300">Current Progress (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={formData.currentProgressPercentage}
                    onChange={(e) => setFormData({ ...formData, currentProgressPercentage: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm font-mono text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300">Target Deadline</label>
                  <input
                    type="date"
                    required
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm font-mono text-white"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300">Projected Financial Savings</label>
                  <input
                    type="text"
                    required
                    value={formData.estimatedFinancialSaving}
                    onChange={(e) => setFormData({ ...formData, estimatedFinancialSaving: e.target.value })}
                    placeholder="e.g. ₹2,50,000"
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm font-mono font-semibold text-white"
                  />
                </div>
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
                  className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 cursor-pointer"
                >
                  Save Goal
                </button>
              </div>
            </form>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}
