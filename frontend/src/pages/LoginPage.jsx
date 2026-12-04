import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import {
  Zap,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  Leaf,
  Eye,
  EyeOff,
  AlertCircle,
  TrendingUp,
  Activity,
  Building2,
  Sun,
  Moon,
} from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@sparkwatch.io');
  const [password, setPassword] = useState('password123');
  const [loginRole, setLoginRole] = useState('Admin');
  const [buildings, setBuildings] = useState([]);
  const [buildingsLoading, setBuildingsLoading] = useState(false);
  const [selectedBuildingId, setSelectedBuildingId] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBuildings = async () => {
      try {
        setBuildingsLoading(true);
        const res = await api.get('/buildings', { params: { limit: 100 } });
        if (res.data?.success && Array.isArray(res.data.data)) {
          setBuildings(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load buildings for login:', err);
      } finally {
        setBuildingsLoading(false);
      }
    };
    fetchBuildings();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (loginRole === 'Resident' && !selectedBuildingId) {
      setError('Please select your Building before signing in as Resident.');
      return;
    }

    setLoading(true);

    try {
      const userData = await login(
        email,
        password,
        loginRole,
        loginRole === 'Resident' ? selectedBuildingId : undefined
      );
      // Redirect based on role
      if (userData.role === 'Admin') {
        navigate('/dashboard');
      } else if (userData.role === 'Facility Manager') {
        navigate('/buildings');
      } else {
        // Resident
        navigate('/resident-dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const setRoleDemo = (demoEmail, role) => {
    setEmail(demoEmail);
    setPassword('password123');
    setLoginRole(role);
    if (role === 'Resident' && !selectedBuildingId && buildings.length > 0) {
      setSelectedBuildingId(buildings[0]._id);
    }
    setError('');
  };

  return (
    <div className="relative flex min-h-screen bg-[#060B14] bg-trading-grid text-slate-100">
      <button
        type="button"
        onClick={toggleTheme}
        title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        className="fixed top-4 right-4 z-50 rounded-xl border border-slate-800 bg-[#0D1526]/90 p-2.5 text-slate-300 shadow-lg backdrop-blur-md hover:border-emerald-500/40 transition-colors cursor-pointer"
      >
        {isDark ? <Sun className="h-4.5 w-4.5 text-amber-400" /> : <Moon className="h-4.5 w-4.5 text-teal-600" />}
      </button>
      {/* Left decorative FinTech branding column */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between border-r border-slate-800/80 bg-gradient-to-br from-[#091224] via-[#07101F] to-[#040811] p-12 text-white relative overflow-hidden">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="absolute -left-24 -bottom-24 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 shadow-lg shadow-emerald-500/25">
            <Zap className="h-6 w-6 fill-slate-950/20" />
          </div>
          <div>
            <span className="text-2xl font-extrabold tracking-tight text-white">
              Spark<span className="text-emerald-400">Watch</span>
            </span>
            <span className="block text-[10px] font-bold tracking-widest text-teal-400 uppercase">
              Energy & Water Trading Terminal
            </span>
          </div>
        </div>

        <div className="relative z-10 my-auto max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-400 border border-emerald-500/30">
            <Leaf className="h-3.5 w-3.5" />
            <span>Institutional Sustainability Intelligence</span>
          </div>

          <h2 className="text-4xl font-extrabold tracking-tight text-white leading-[1.15]">
            Real-Time Telemetry & Conservation Terminal for Smart Campuses.
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Sub-meter energy monitoring, automated surge & leak anomaly rules, progressive tariff estimation, and MongoDB Atlas telemetry—secured by 256-bit JWT RBAC.
          </p>

          {/* Trading-terminal styled metric preview tiles */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-800/80">
            <div className="rounded-xl border border-slate-800 bg-[#0D1526]/90 p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <Activity className="h-3.5 w-3.5 text-emerald-400" />
                <span>Access Tiers</span>
              </div>
              <span className="mt-1.5 block text-xl font-bold font-mono text-white">3 Roles</span>
              <p className="text-[11px] text-slate-500">Admin, Mgr, Resident</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0D1526]/90 p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <TrendingUp className="h-3.5 w-3.5 text-cyan-400" />
                <span>Socket Stream</span>
              </div>
              <span className="mt-1.5 block text-xl font-bold font-mono text-emerald-400">LIVE</span>
              <p className="text-[11px] text-slate-500">Real-time sub-meters</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0D1526]/90 p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-teal-400" />
                <span>Security</span>
              </div>
              <span className="mt-1.5 block text-xl font-bold font-mono text-white">JWT 256</span>
              <p className="text-[11px] text-slate-500">Bcrypt Encrypted</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Role-Based Access Control & MongoDB Atlas Powered</span>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="flex flex-1 flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-800/90 bg-[#0D1526]/95 p-7 sm:p-8 shadow-2xl shadow-black/50 backdrop-blur-xl">
          {/* Mobile brand header */}
          <div className="flex items-center gap-2.5 mb-6 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950">
              <Zap className="h-5 w-5" />
            </div>
            <span className="text-xl font-extrabold text-white">
              Spark<span className="text-emerald-400">Watch</span>
            </span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-white">
            Sign In to Terminal
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Select your access role and authenticate with your credentials
          </p>

          {error && (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/15 p-3 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {/* Login Role Selector */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Login As
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[
                  { value: 'Admin', label: '👑 Admin', activeClass: 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30' },
                  { value: 'Facility Manager', label: '🏢 Manager', activeClass: 'border-teal-500/60 bg-teal-500/15 text-teal-300 ring-1 ring-teal-500/30' },
                  { value: 'Resident', label: '🏠 Resident', activeClass: 'border-cyan-500/60 bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/30' },
                ].map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => { setLoginRole(r.value); setError(''); }}
                    className={`rounded-xl border p-2.5 text-center text-xs font-semibold transition-all cursor-pointer ${
                      loginRole === r.value
                        ? r.activeClass
                        : 'border-slate-800 bg-[#131E36]/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300">
                Institutional Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                  className="w-full rounded-xl border border-slate-800 bg-[#131E36]/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 transition-all focus:border-emerald-500/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-800 bg-[#131E36]/80 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 transition-all focus:border-emerald-500/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {loginRole === 'Resident' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Select Your Building *
                </label>
                <div className="relative mt-1.5">
                  <Building2 className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-400" />
                  <select
                    required
                    value={selectedBuildingId}
                    onChange={(e) => {
                      setSelectedBuildingId(e.target.value);
                      setError('');
                    }}
                    disabled={buildingsLoading}
                    className="w-full rounded-xl border border-slate-800 bg-[#131E36]/80 py-2.5 pl-10 pr-4 text-sm text-white transition-all focus:border-cyan-500/70 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                  >
                    <option value="">
                      {buildingsLoading
                        ? 'Loading buildings...'
                        : buildings.length === 0
                        ? 'No buildings available'
                        : '-- Choose Your Building --'}
                    </option>
                    {buildings.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name} ({b.code})
                      </option>
                    ))}
                  </select>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  You will view live meters & readings for this building only.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
              ) : (
                <>
                  <span>Sign In as {loginRole}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Switcher */}
          <div className="mt-6 rounded-xl border border-slate-800 bg-[#09101E]/80 p-3.5">
            <span className="block text-[10px] font-bold tracking-widest text-slate-500 uppercase">
              Quick Role Autofill (Demo Accounts)
            </span>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setRoleDemo('admin@sparkwatch.io', 'Admin')}
                className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-2 text-center text-[11px] font-semibold text-emerald-400 hover:bg-emerald-500/20 transition-colors cursor-pointer"
              >
                👑 Admin
              </button>
              <button
                type="button"
                onClick={() => setRoleDemo('manager@sparkwatch.io', 'Facility Manager')}
                className="rounded-lg border border-teal-500/25 bg-teal-500/10 p-2 text-center text-[11px] font-semibold text-teal-400 hover:bg-teal-500/20 transition-colors cursor-pointer"
              >
                🏢 Facility Mgr
              </button>
              <button
                type="button"
                onClick={() => setRoleDemo('resident@sparkwatch.io', 'Resident')}
                className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 p-2 text-center text-[11px] font-semibold text-cyan-400 hover:bg-cyan-500/20 transition-colors cursor-pointer"
              >
                🏠 Resident
              </button>
            </div>
            <p className="mt-2 text-[11px] text-slate-400 text-center font-mono">
              Demo Password: <span className="text-slate-200">password123</span>
            </p>
          </div>

          <div className="mt-6 text-center text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-emerald-400 hover:underline">
              Register as Resident
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
