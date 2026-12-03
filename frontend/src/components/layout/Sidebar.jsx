import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  LayoutDashboard,
  Building2,
  Layers,
  Zap,
  Droplets,
  Activity,
  BarChart3,
  Bell,
  Target,
  Trophy,
  Leaf,
  Calculator,
  Radio,
  TrendingUp,
  Users,
  Settings,
  X,
  ShieldCheck,
} from 'lucide-react';

const allNavItems = [
  { section: 'Core Overview', roles: ['Admin', 'Facility Manager', 'Resident'] },
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['Admin'] },
  { name: 'Resident Dashboard', path: '/resident-dashboard', icon: LayoutDashboard, roles: ['Resident'] },
  { name: 'Live Monitoring', path: '/live-monitoring', icon: Radio, roles: ['Admin', 'Facility Manager', 'Resident'] },
  { name: 'Analytics & Reports', path: '/analytics', icon: BarChart3, roles: ['Admin', 'Facility Manager'] },

  { section: 'Infrastructure', roles: ['Admin', 'Facility Manager'] },
  { name: 'Buildings', path: '/buildings', icon: Building2, roles: ['Admin', 'Facility Manager'] },
  { name: 'Floors & Rooms', path: '/floors-rooms', icon: Layers, roles: ['Admin', 'Facility Manager'] },
  { name: 'Electricity Meters', path: '/electricity-meters', icon: Zap, roles: ['Admin', 'Facility Manager'] },
  { name: 'Water Meters', path: '/water-meters', icon: Droplets, roles: ['Admin', 'Facility Manager'] },
  { name: 'Readings Log', path: '/readings', icon: Activity, roles: ['Admin', 'Facility Manager'] },

  { section: 'Sustainability & Insights', roles: ['Admin', 'Facility Manager', 'Resident'] },
  { name: 'Saving Targets', path: '/targets', icon: Target, roles: ['Admin', 'Facility Manager', 'Resident'] },
  { name: 'Eco Leaderboard', path: '/leaderboard', icon: Trophy, roles: ['Admin', 'Facility Manager', 'Resident'] },
  { name: 'Carbon Footprint', path: '/carbon-footprint', icon: Leaf, roles: ['Admin', 'Facility Manager'] },
  { name: 'Bill Estimator', path: '/bill-estimator', icon: Calculator, roles: ['Admin', 'Facility Manager'] },
  { name: 'Usage Forecast', path: '/forecast', icon: TrendingUp, roles: ['Admin', 'Facility Manager'] },

  { section: 'Administration', roles: ['Admin', 'Facility Manager', 'Resident'] },
  { name: 'Alerts & Incidents', path: '/alerts', icon: Bell, showAlertBadge: true, roles: ['Admin', 'Facility Manager'] },
  { name: 'User Management', path: '/users', icon: Users, roles: ['Admin'] },
  { name: 'Settings & Profile', path: '/settings', icon: Settings, roles: ['Admin', 'Facility Manager', 'Resident'] },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const currentRole = user?.role || 'Resident';
  const [unresolvedAlerts, setUnresolvedAlerts] = useState(0);

  useEffect(() => {
    const fetchAlertCount = async () => {
      try {
        const res = await api.get('/alerts');
        if (res.data?.success) {
          const count = res.data.data.filter((a) => a.status !== 'Resolved').length;
          setUnresolvedAlerts(count);
        }
      } catch {
        // ignore if unauthenticated
      }
    };
    if (user && (currentRole === 'Admin' || currentRole === 'Facility Manager')) {
      fetchAlertCount();
    }
  }, [user, currentRole]);

  // Filter items visible to current role
  const visibleNav = allNavItems.filter((item) => {
    if (!item.roles) return true;
    return item.roles.includes(currentRole);
  });

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-72 flex-col border-r border-slate-800/85 bg-[#090F1D] transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl shadow-black/80' : '-translate-x-full'
        }`}
      >
        {/* Brand Logo header */}
        <div className="flex h-18 items-center justify-between border-b border-slate-800/80 px-5">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 shadow-lg shadow-emerald-500/25">
              <Zap className="h-5 w-5 fill-slate-950/20" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white">
                Spark<span className="text-emerald-400">Watch</span>
              </span>
              <span className="block text-[10px] font-bold tracking-widest text-teal-400/80 uppercase">
                Eco Telemetry OS
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Role Badge in Sidebar */}
        <div className="px-4 pt-4 pb-1">
          <div className="flex items-center justify-between rounded-xl bg-[#0F182D] p-3 border border-slate-800/80">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/60" />
              <span className="text-xs font-bold text-slate-100 truncate">
                {user?.name || 'Guest User'}
              </span>
            </div>
            <span className="shrink-0 rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
              {currentRole}
            </span>
          </div>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
          {visibleNav.map((item, index) => {
            if (item.section) {
              return (
                <div
                  key={`sec-${index}`}
                  className="px-3 pt-4 pb-1.5 text-[10px] font-bold tracking-widest text-slate-500 uppercase"
                >
                  {item.section}
                </div>
              );
            }

            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => {
                  if (window.innerWidth < 1024) onClose();
                }}
                className={({ isActive }) =>
                  `group relative flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-500/15 to-teal-500/5 text-emerald-400 font-semibold border border-emerald-500/25 shadow-sm'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-400 shadow-sm shadow-emerald-400/60" />
                    )}
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`h-4.5 w-4.5 transition-colors ${
                          isActive ? 'text-emerald-400' : 'text-slate-500 group-hover:text-emerald-400/80'
                        }`}
                      />
                      <span>{item.name}</span>
                    </div>
                    {item.showAlertBadge && unresolvedAlerts > 0 && (
                      <span className="rounded-full bg-rose-500/20 border border-rose-500/40 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-400">
                        {unresolvedAlerts}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Sustainability footer card */}
        <div className="border-t border-slate-800/80 p-4">
          <div className="rounded-2xl bg-gradient-to-br from-[#0F1B33] to-[#0B1426] p-3.5 border border-emerald-500/20">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Campus Green Verified</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
              256-bit JWT RBAC active for <span className="text-slate-200 font-medium">{currentRole}</span>.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
