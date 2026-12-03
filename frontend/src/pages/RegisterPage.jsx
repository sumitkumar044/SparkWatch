import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Zap, Mail, User, ArrowRight, ShieldCheck, AlertCircle, Info, Lock, Sun, Moon } from 'lucide-react';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    department: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: 'Resident', // Always Resident for self-registration
        department: formData.department,
        phone: formData.phone,
      });

      navigate('/live-monitoring');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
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
      {/* Left side decoration */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between border-r border-slate-800/80 bg-gradient-to-br from-[#091224] via-[#07101F] to-[#040811] p-12 text-white relative overflow-hidden">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="absolute -left-24 -bottom-24 h-96 w-96 rounded-full bg-teal-500/15 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 shadow-lg shadow-emerald-500/25">
            <Zap className="h-6 w-6 fill-slate-950/20" />
          </div>
          <div>
            <span className="text-2xl font-extrabold tracking-tight text-white">
              Spark<span className="text-emerald-400">Watch</span>
            </span>
            <span className="block text-[10px] font-bold tracking-widest text-teal-400 uppercase">
              Eco Telemetry OS
            </span>
          </div>
        </div>

        <div className="relative z-10 my-auto max-w-lg space-y-4">
          <h2 className="text-3xl font-extrabold tracking-tight text-white leading-tight">
            Join the Campus Sustainability & Resource Monitoring Network.
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Gain immediate visibility into live hostel telemetry, eco-leaderboard rankings, saving goals, and conservation milestones.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Role-Based Access Control & MongoDB Atlas Powered</span>
        </div>
      </div>

      {/* Register Form */}
      <div className="flex flex-1 flex-col justify-center px-6 py-12 sm:px-12 lg:px-16 overflow-y-auto">
        <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-800/90 bg-[#0D1526]/95 p-7 sm:p-8 shadow-2xl shadow-black/50 backdrop-blur-xl">
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Register as Resident
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Create your Resident profile on Spark Watch
          </p>

          {/* Info Notice */}
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3 text-xs text-cyan-300">
            <Info className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
            <span>
              Only <strong className="text-white">Resident</strong> accounts can self-register. Admin and Facility Manager accounts are created by the System Admin.
            </span>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/15 p-3 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="mt-6 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-300">Full Name</label>
              <div className="relative mt-1">
                <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-800 bg-[#131E36]/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-emerald-500/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300">Work / Student Email</label>
              <div className="relative mt-1">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@university.edu"
                  className="w-full rounded-xl border border-slate-800 bg-[#131E36]/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-emerald-500/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300">Department / Cell</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  placeholder="e.g. CSE Dept"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36]/80 py-2.5 px-3 text-sm text-white placeholder-slate-500 focus:border-emerald-500/70 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300">Phone (Optional)</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98765xxxxx"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36]/80 py-2.5 px-3 text-sm text-white placeholder-slate-500 focus:border-emerald-500/70 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300">Password</label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Min 6 chars"
                    className="w-full rounded-xl border border-slate-800 bg-[#131E36]/80 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-emerald-500/70 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300">Confirm</label>
                <input
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Re-enter password"
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-[#131E36]/80 py-2.5 px-3 text-sm text-white placeholder-slate-500 focus:border-emerald-500/70 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
              ) : (
                <>
                  <span>Register as Resident</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-emerald-400 hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
