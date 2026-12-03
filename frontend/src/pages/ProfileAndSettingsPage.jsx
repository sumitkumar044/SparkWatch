import React, { useState, useEffect } from 'react';
import { PageHeader, Card } from '../components/ui/Cards';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { CheckCircle2, AlertCircle, Sun, Moon } from 'lucide-react';

export default function ProfileAndSettingsPage() {
  const { user: authUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState(null);
  const [notificationType, setNotificationType] = useState('success');

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');

  const [notifyWhatsApp, setNotifyWhatsApp] = useState(true);
  const [notifyDigest, setNotifyDigest] = useState(true);
  const [surgeThreshold, setSurgeThreshold] = useState(35);
  const [leakThreshold, setLeakThreshold] = useState(10);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get('/auth/me');
      if (res.data?.success) {
        const u = res.data.data;
        setProfile(u);
        setDisplayName(u.name || '');
        setPhone(u.phone || '');
        setDepartment(u.department || '');
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const showToast = (msg, type = 'success') => {
    setNotification(msg);
    setNotificationType(type);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (profile?._id && authUser?.role === 'Admin') {
        await api.put(`/users/${profile._id}`, {
          department,
        });
      }
      showToast('Profile & Alert Preferences updated successfully!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update preferences', 'error');
    } finally {
      setSaving(false);
    }
  };

  const initials = profile?.name
    ? profile.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Profile"
        description="Manage your institutional profile, assigned facilities, notification preferences and security credentials."
      />

      {notification && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-bold ${
            notificationType === 'error'
              ? 'border-rose-500/35 bg-rose-500/15 text-rose-300'
              : 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
          }`}
        >
          {notificationType === 'error' ? (
            <AlertCircle className="h-4 w-4 text-rose-400" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          )}
          <span>{notification}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile Card */}
        <div className="space-y-6">
          <Card className="text-center">
            {loading && !profile ? (
              <div className="py-10 flex justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-3 border-emerald-500 border-t-transparent" />
              </div>
            ) : (
              <>
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 text-2xl font-black shadow-lg shadow-emerald-500/20">
                  {initials}
                </div>
                <h3 className="mt-4 font-bold text-white text-lg">
                  {profile?.name || authUser?.name || 'Authorized Officer'}
                </h3>
                <p className="text-xs text-slate-400">{profile?.department || 'Operations'}</p>
                <span className="mt-2.5 inline-block rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/30">
                  {profile?.role || authUser?.role || 'Resident'}
                </span>

                <div className="mt-6 border-t border-slate-800 pt-4 text-left text-xs space-y-2.5 text-slate-400">
                  <div className="flex justify-between items-center">
                    <span>Institutional Email:</span>
                    <span className="font-mono font-semibold text-slate-200 truncate max-w-44">
                      {profile?.email || authUser?.email || '-'}
                    </span>
                  </div>
                  <div className="flex justify-between items-start gap-2">
                    <span className="shrink-0">Assigned Facility:</span>
                    <span className="font-semibold text-slate-200 text-right">
                      {Array.isArray(profile?.assignedBuildings) && profile.assignedBuildings.length > 0
                        ? profile.assignedBuildings.map((b) => b.name || b.code).join(', ')
                        : profile?.assignedBuilding?.name || 'All Campus Zones'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Account Status:</span>
                    <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-extrabold text-emerald-400">
                      {profile?.status || 'Active'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>System Role:</span>
                    <span className="font-mono text-slate-200">{profile?.role || 'Resident'}</span>
                  </div>
                </div>
              </>
            )}
          </Card>
        </div>

        {/* Settings Form */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSaveProfile}>
            <Card title="Alert Thresholds & Platform Preferences">
              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-300">Full Name</label>
                  <input
                    type="text"
                    disabled
                    value={displayName}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-[#09101E] p-2.5 text-sm text-slate-400 cursor-not-allowed"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Name is managed by System Administrator.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-slate-300">Department / Cell</label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. Estate Dept"
                      className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-300">Contact Phone</label>
                    <input
                      type="text"
                      disabled
                      value={phone || '+91 98765xxxxx'}
                      className="mt-1 w-full rounded-xl border border-slate-800 bg-[#09101E] p-2.5 text-sm font-mono text-slate-400 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="font-semibold text-slate-300">Power Surge Spike Threshold (%)</label>
                    <input
                      type="number"
                      value={surgeThreshold}
                      onChange={(e) => setSurgeThreshold(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm font-mono text-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-300">Continuous Water Leak Flow (L/min)</label>
                    <input
                      type="number"
                      value={leakThreshold}
                      onChange={(e) => setLeakThreshold(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36] p-2.5 text-sm font-mono text-white"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 space-y-3">
                  <h4 className="font-bold text-white">Incident Notification Channels</h4>
                  <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifyWhatsApp}
                      onChange={(e) => setNotifyWhatsApp(e.target.checked)}
                      className="rounded accent-emerald-400"
                    />
                    <span>Send urgent WhatsApp/SMS alerts for critical hostel water overflows & electrical surges</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifyDigest}
                      onChange={(e) => setNotifyDigest(e.target.checked)}
                      className="rounded accent-emerald-400"
                    />
                    <span>Email weekly campus sustainability digest to estate and energy monitoring committee</span>
                  </label>
                </div>

                <div className="pt-4 border-t border-slate-800 space-y-3">
                  <h4 className="font-bold text-white">Appearance & Theme</h4>
                  <p className="text-[11px] text-slate-400">
                    Choose between Dark Terminal and Clean Light mode. Your preference is saved across sessions.
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setTheme('dark')}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                        theme === 'dark'
                          ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
                          : 'border-slate-800 bg-[#131E36] text-slate-400 hover:text-white'
                      }`}
                    >
                      <Moon className="h-4 w-4" />
                      <span>Dark Mode</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTheme('light')}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                        theme === 'light'
                          ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
                          : 'border-slate-800 bg-[#131E36] text-slate-400 hover:text-white'
                      }`}
                    >
                      <Sun className="h-4 w-4" />
                      <span>Light Mode</span>
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Preferences'}
                  </button>
                </div>
              </div>
            </Card>
          </form>
        </div>
      </div>
    </div>
  );
}
