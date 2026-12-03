import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export function StatCard({ title, value, unit, change, period, icon: Icon, color = 'emerald' }) {
  const isPositiveSaving = change < 0; // for energy/water, reduction is positive

  const colorVariants = {
    emerald: {
      bg: 'bg-emerald-500/15',
      text: 'text-emerald-400',
      border: 'border-slate-800/90 hover:border-emerald-500/40',
      glow: 'hover:shadow-emerald-500/10',
      accentBar: 'from-emerald-500 to-teal-400',
    },
    sky: {
      bg: 'bg-cyan-500/15',
      text: 'text-cyan-400',
      border: 'border-slate-800/90 hover:border-cyan-500/40',
      glow: 'hover:shadow-cyan-500/10',
      accentBar: 'from-cyan-500 to-sky-400',
    },
    amber: {
      bg: 'bg-amber-500/15',
      text: 'text-amber-400',
      border: 'border-slate-800/90 hover:border-amber-500/40',
      glow: 'hover:shadow-amber-500/10',
      accentBar: 'from-amber-500 to-orange-400',
    },
    teal: {
      bg: 'bg-teal-500/15',
      text: 'text-teal-400',
      border: 'border-slate-800/90 hover:border-teal-500/40',
      glow: 'hover:shadow-teal-500/10',
      accentBar: 'from-teal-500 to-emerald-400',
    },
    rose: {
      bg: 'bg-rose-500/15',
      text: 'text-rose-400',
      border: 'border-slate-800/90 hover:border-rose-500/40',
      glow: 'hover:shadow-rose-500/10',
      accentBar: 'from-rose-500 to-pink-500',
    },
  };

  const scheme = colorVariants[color] || colorVariants.emerald;

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl bg-[#0D1526]/95 p-5 shadow-lg shadow-black/25 border ${scheme.border} ${scheme.glow} transition-all duration-200 hover:-translate-y-0.5`}
    >
      <div className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r ${scheme.accentBar} opacity-60 group-hover:opacity-100 transition-opacity`} />

      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{title}</p>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${scheme.bg} ${scheme.text} border border-white/5`}>
          <Icon className="h-4.5 w-4.5" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-1.5 flex-wrap">
        <span className="text-2xl sm:text-[26px] font-bold tracking-tight text-white font-mono tabular-nums">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </span>
        {unit && <span className="text-xs font-semibold text-slate-400">{unit}</span>}
      </div>

      {(change !== undefined || period) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {change !== undefined && (
            <span
              className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                isPositiveSaving
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                  : 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
              }`}
            >
              {isPositiveSaving ? (
                <ArrowDownRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowUpRight className="h-3.5 w-3.5" />
              )}
              {Math.abs(change)}%
            </span>
          )}
          {period && <span className="text-[11px] text-slate-500 truncate">{period}</span>}
        </div>
      )}
    </div>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 border-b border-slate-800/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-xs sm:text-sm text-slate-400 leading-relaxed max-w-3xl">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function Card({ title, subtitle, action, children, className = '' }) {
  return (
    <div className={`rounded-2xl border border-slate-800/85 bg-[#0D1526]/95 p-5 sm:p-6 shadow-xl shadow-black/25 backdrop-blur-sm transition-colors ${className}`}>
      {(title || subtitle || action) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/60 pb-3.5">
          <div>
            {title && <h3 className="font-semibold text-white text-sm sm:text-base tracking-tight">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

export function StatusBadge({ status }) {
  const getStyles = () => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'online':
      case 'resolved':
      case 'leading':
      case 'on track':
      case 'completed':
      case 'occupied':
      case 'normal':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'investigating':
      case 'warning':
      case 'needs push':
      case 'maintenance':
      case 'almost done':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'offline':
      case 'critical':
      case 'alert zone':
      case 'unresolved':
      case 'suspended':
      case 'faulty':
      case 'at risk':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${getStyles()}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current shadow-xs" />
      {status}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, message, actionText, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-[#0D1526]/60 p-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 mb-4">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-1 max-w-sm text-xs sm:text-sm text-slate-400">{message}</p>
      {actionText && (
        <button
          onClick={onAction}
          className="mt-5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-colors cursor-pointer"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}

export function SkeletonGrid({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="h-44 rounded-2xl border border-slate-800/80 skeleton-dark p-6" />
      ))}
    </div>
  );
}
