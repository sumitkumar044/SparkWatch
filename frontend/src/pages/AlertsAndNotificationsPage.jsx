import React, { useState, useEffect } from 'react';
import { PageHeader, StatusBadge } from '../components/ui/Cards';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { AlertTriangle, CheckCircle, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function AlertsAndNotificationsPage() {
  const { isAdmin, isFacilityManager } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [filterType, setFilterType] = useState('All');
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/alerts');
      if (res.data?.success) {
        setAlerts(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleUpdateStatus = async (alertId, newStatus) => {
    try {
      await api.put(`/alerts/${alertId}`, { status: newStatus });
      showToast(`Alert marked as ${newStatus}!`);
      fetchAlerts();
    } catch {
      alert('Failed to update alert status');
    }
  };

  const filteredAlerts = alerts.filter((a) => {
    if (filterType === 'All') return true;
    return (
      a.alertType?.toLowerCase() === filterType.toLowerCase() ||
      a.category?.toLowerCase() === filterType.toLowerCase()
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Alerts & Threshold Breaches"
        description="Automated anomaly alerts generated when meter consumption breaches configured limits (MongoDB Connected)."
        actions={
          <button
            onClick={fetchAlerts}
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0D1526] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/40 hover:bg-[#131E36] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-emerald-400 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Incidents</span>
          </button>
        }
      />

      {notification && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 p-3 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto rounded-2xl border border-slate-800/85 bg-[#0D1526] p-3 shadow-lg">
        {['All', 'Critical', 'Warning', 'Water', 'Electricity'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterType(tab)}
            className={`rounded-xl px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer shrink-0 ${
              filterType === tab
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-[#131E36] text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Alerts List */}
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-emerald-500 border-t-transparent" />
        </div>
      ) : filteredAlerts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-[#0D1526]/60 p-12 text-center text-slate-400 text-xs">
          No threshold breaches matching active filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAlerts.map((alert) => (
            <div
              key={alert._id}
              className={`rounded-2xl border p-5 shadow-lg transition-all ${
                alert.alertType === 'Critical'
                  ? 'border-rose-500/40 bg-gradient-to-r from-rose-500/10 to-[#0D1526]'
                  : alert.alertType === 'Warning'
                  ? 'border-amber-500/40 bg-gradient-to-r from-amber-500/10 to-[#0D1526]'
                  : 'border-slate-800 bg-[#0D1526]'
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                      alert.alertType === 'Critical'
                        ? 'bg-rose-500/20 border-rose-500/30 text-rose-400'
                        : alert.alertType === 'Warning'
                        ? 'bg-amber-500/20 border-amber-500/30 text-amber-400'
                        : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                    }`}
                  >
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-300">
                        {alert.meter?.meterId || 'METER'}
                      </span>
                      <span className="rounded-md bg-[#131E36] border border-slate-700 px-2 py-0.5 text-[11px] font-bold text-slate-200">
                        {alert.category}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">
                        • {new Date(alert.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-sm font-bold text-white">{alert.title}</h4>
                    <p className="mt-1 text-xs text-slate-300 leading-relaxed">{alert.message}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-400 font-mono">
                      <span>
                        Threshold Limit: <strong className="text-slate-200">{alert.thresholdLimit}</strong>
                      </span>
                      <span>
                        Recorded Value: <strong className="text-rose-400 font-bold">{alert.actualValue}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 sm:self-center shrink-0">
                  <StatusBadge status={alert.status} />
                  {(isAdmin || isFacilityManager) && alert.status !== 'Resolved' && (
                    <button
                      onClick={() => handleUpdateStatus(alert._id, 'Resolved')}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer shadow-md shadow-emerald-500/20 transition-colors"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      <span>Mark as Resolved</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
