import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';
import {
  Menu,
  Bell,
  Search,
  ChevronDown,
  User,
  LogOut,
  AlertTriangle,
  Activity,
  Building2,
  Zap,
  Droplets,
  BarChart3,
  Sun,
  Moon,
} from 'lucide-react';

export default function Navbar({ onMenuClick }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecentAlerts = async () => {
      try {
        const res = await api.get('/alerts');
        if (res.data?.success) {
          setRecentAlerts(res.data.data.slice(0, 5));
        }
      } catch {
        // silently fallback if unauthenticated
      }
    };
    if (user) {
      fetchRecentAlerts();
    }
  }, [user]);

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const unreadCount = recentAlerts.filter((a) => a.status === 'Unresolved').length;

  // Quick navigation jump matching user's search
  const quickRoutes = [
    { label: 'Live Telemetry & Simulator', path: '/live-monitoring', icon: Activity, roles: ['Admin', 'Facility Manager', 'Resident'] },
    { label: 'Admin Terminal Dashboard', path: '/dashboard', icon: BarChart3, roles: ['Admin'] },
    { label: 'Buildings & Hostels', path: '/buildings', icon: Building2, roles: ['Admin', 'Facility Manager'] },
    { label: 'Electricity Meters', path: '/electricity-meters', icon: Zap, roles: ['Admin', 'Facility Manager'] },
    { label: 'Water Flow Meters', path: '/water-meters', icon: Droplets, roles: ['Admin', 'Facility Manager'] },
    { label: 'Readings & CSV Import', path: '/readings', icon: Activity, roles: ['Admin', 'Facility Manager'] },
    { label: 'Alerts & Threshold Breaches', path: '/alerts', icon: AlertTriangle, roles: ['Admin', 'Facility Manager'] },
    { label: 'Bill & Tariff Estimator', path: '/bill-estimator', icon: BarChart3, roles: ['Admin', 'Facility Manager'] },
    { label: 'Eco Campus Leaderboard', path: '/leaderboard', icon: Activity, roles: ['Admin', 'Facility Manager', 'Resident'] },
  ].filter((r) => r.roles.includes(user?.role || 'Resident'));

  const filteredQuickRoutes = searchQuery.trim()
    ? quickRoutes.filter((r) => r.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  return (
    <header className="sticky top-0 z-30 flex h-18 w-full items-center justify-between border-b border-slate-800/80 bg-[#090F1D]/90 px-4 sm:px-6 backdrop-blur-xl">
      {/* Left side: Hamburger button + Search */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-xl border border-slate-800 bg-[#0F182D] p-2 text-slate-300 hover:bg-slate-800 hover:text-white lg:hidden cursor-pointer"
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative hidden md:block w-72 lg:w-96">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setShowSearchResults(true)}
            onBlur={() => setTimeout(() => setShowSearchResults(false), 180)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchResults(true);
            }}
            placeholder="Quick jump to meters, buildings, alerts..."
            className="w-full rounded-xl border border-slate-800 bg-[#0D1526] py-2 pl-10 pr-4 text-xs sm:text-sm text-slate-100 placeholder-slate-500 transition-all focus:border-emerald-500/60 focus:bg-[#101A30] focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
          {showSearchResults && filteredQuickRoutes.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 rounded-xl border border-slate-800 bg-[#0D1526] p-1.5 shadow-2xl shadow-black/70 z-50">
              {filteredQuickRoutes.map((route) => {
                const Icon = route.icon;
                return (
                  <button
                    key={route.path}
                    type="button"
                    onMouseDown={() => {
                      navigate(route.path);
                      setSearchQuery('');
                      setShowSearchResults(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    <Icon className="h-3.5 w-3.5 text-emerald-400" />
                    <span>{route.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right side: Live Market/Grid Pill + Theme Toggle + Notifications + Profile dropdown */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Real-time status chip */}
        <div className="hidden sm:flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shadow-xs shadow-emerald-400" />
          <span className="font-mono text-[11px]">LIVE • {user?.role || 'Guest'}</span>
        </div>

        {/* Dark / Light Mode Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="rounded-xl border border-slate-800 bg-[#0D1526] p-2 text-slate-300 hover:border-emerald-500/40 hover:bg-slate-800/80 hover:text-emerald-400 transition-colors cursor-pointer"
        >
          {isDark ? <Sun className="h-4.5 w-4.5 text-amber-400" /> : <Moon className="h-4.5 w-4.5 text-teal-600" />}
        </button>

        {/* Notifications toggle */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className="relative rounded-xl border border-slate-800 bg-[#0D1526] p-2 text-slate-300 hover:border-slate-700 hover:bg-slate-800/80 hover:text-white transition-colors cursor-pointer"
            aria-label="System notifications"
          >
            <Bell className="h-4.5 w-4.5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 font-mono text-[9px] font-bold text-white shadow-sm shadow-rose-500/50">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-800 bg-[#0D1526] p-4 shadow-2xl shadow-black/70 z-50">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-semibold text-white text-sm">System Alerts & Notices</h3>
                <Link
                  to="/alerts"
                  onClick={() => setShowNotifications(false)}
                  className="text-xs text-emerald-400 font-semibold hover:underline"
                >
                  View all ({recentAlerts.length})
                </Link>
              </div>
              <div className="mt-3 space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {recentAlerts.length === 0 ? (
                  <p className="text-center py-6 text-xs text-slate-500">No active alerts recorded.</p>
                ) : (
                  recentAlerts.map((a) => (
                    <div
                      key={a._id}
                      className="flex gap-3 rounded-xl border border-slate-800/80 bg-[#131E36]/70 p-2.5 text-xs hover:border-slate-700 transition-colors"
                    >
                      <AlertTriangle
                        className={`h-4 w-4 shrink-0 mt-0.5 ${
                          a.alertType === 'Critical' ? 'text-rose-400' : 'text-amber-400'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-100 truncate">{a.title}</p>
                        <p className="text-slate-400 text-[11px] line-clamp-2 mt-0.5">{a.message}</p>
                        <span className="text-[10px] font-mono text-slate-500 mt-1 inline-block">
                          {new Date(a.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User profile dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#0D1526] p-1.5 sm:px-3 hover:border-slate-700 hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500/25 to-teal-500/20 border border-emerald-500/30 font-bold text-emerald-400 text-xs">
              {getInitials(user?.name)}
            </div>
            <div className="hidden text-left md:block">
              <span className="block text-xs font-semibold text-slate-100">
                {user?.name || 'Authorized User'}
              </span>
              <span className="block text-[10px] text-slate-400">
                {user?.role || 'Resident'}
              </span>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden sm:block" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-800 bg-[#0D1526] p-2 shadow-2xl shadow-black/70 z-50">
              <div className="px-3 py-2 border-b border-slate-800">
                <p className="text-xs font-semibold text-white">{user?.name}</p>
                <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                <span className="mt-1.5 inline-block rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                  {user?.role}
                </span>
              </div>
              <div className="py-1 space-y-0.5">
                <Link
                  to="/settings"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800/80 hover:text-white transition-colors"
                >
                  <User className="h-4 w-4 text-emerald-400" />
                  <span>Account Settings</span>
                </Link>
                <button
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/15 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
