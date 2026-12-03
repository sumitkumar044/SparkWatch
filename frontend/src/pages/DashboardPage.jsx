import React, { useState, useEffect, useMemo } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import '../utils/chartSetup';
import { defaultLineOptions, dualBarOptions, withChartTheme } from '../utils/chartSetup';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { StatCard, PageHeader, Card, StatusBadge, SkeletonGrid } from '../components/ui/Cards';
import {
  Zap,
  Droplets,
  Building2,
  Cpu,
  AlertTriangle,
  TrendingDown,
  ArrowRight,
  Calendar,
  Sparkles,
  RefreshCw,
  Leaf,
  Compass,
  Trophy,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const { isDark } = useTheme();
  const [summary, setSummary] = useState(null);
  const [buildings, setBuildings] = useState([]);
  const [meters, setMeters] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [targets, setTargets] = useState([]);
  const [carbon, setCarbon] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      const [
        sumRes,
        bldRes,
        mtrRes,
        altRes,
        anaRes,
        tgtRes,
        carbRes,
        lbRes,
      ] = await Promise.all([
        api.get('/readings/summary'),
        api.get('/buildings'),
        api.get('/meters'),
        api.get('/alerts'),
        api.get('/readings/analytics?period=monthly'),
        api.get('/targets'),
        api.get('/carbon/footprint'),
        api.get('/leaderboard/dynamic'),
      ]);

      if (sumRes.data?.success) setSummary(sumRes.data.data);
      if (bldRes.data?.success) setBuildings(bldRes.data.data);
      if (mtrRes.data?.success) setMeters(mtrRes.data.data);
      if (altRes.data?.success) setAlerts(altRes.data.data);
      if (anaRes.data?.success) setAnalytics(anaRes.data.data);
      if (tgtRes.data?.success) setTargets(tgtRes.data.data);
      if (carbRes.data?.success) setCarbon(carbRes.data.data);
      if (lbRes.data?.success) setLeaderboard(lbRes.data.data?.leaderboard || []);
    } catch (err) {
      console.error('Dashboard data load failed:', err);
      setError(err.response?.data?.message || 'Unable to load dashboard telemetry from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const totalElec = summary?.totalElectricityConsumption ?? 0;
  const totalWater = summary?.totalWaterConsumption ?? 0;
  const totalBuildingsCount = buildings.length;
  const totalMetersCount = meters.length;
  const activeAlertsCount = alerts.filter((a) => a.status !== 'Resolved').length;
  const sustainabilityScore = carbon?.sustainabilityScore ?? 0;
  const netCarbonTons = carbon?.totalEmissionsTCO2e ?? 0;

  // Primary saving target from MongoDB
  const primaryTarget = targets[0] || null;
  const targetGoalPct = primaryTarget?.targetReductionPercentage || 15;
  const currentProgressPct = primaryTarget?.currentProgressPercentage || 0;
  const completionPct = Math.min(100, Math.round((currentProgressPct / (targetGoalPct || 1)) * 100));

  // Chronological daily trend computed across ALL MongoDB readings via /readings/analytics
  const { trendLabels, elecSeries, waterSeries } = useMemo(() => {
    const series = analytics?.timeSeries || [];
    return {
      trendLabels: series.map((item) =>
        new Date(`${item.bucket}T00:00:00`).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        })
      ),
      elecSeries: series.map((item) => Math.round(item.electricityKwh || 0)),
      waterSeries: series.map((item) => +(item.waterKL || 0).toFixed(2)),
    };
  }, [analytics]);

  // Baseline average for electricity comparison
  const elecBaselineSeries = useMemo(() => {
    if (elecSeries.length === 0) return [];
    const avg = elecSeries.reduce((a, b) => a + b, 0) / elecSeries.length;
    return elecSeries.map(() => Math.round(avg));
  }, [elecSeries]);

  const comparisonLabels = analytics?.buildingComparison?.map((b) => b.code || b.name) || [];
  const comparisonElecData = analytics?.buildingComparison?.map((b) => b.electricityKwh) || [];
  const comparisonWaterData = analytics?.buildingComparison?.map((b) => Math.round((b.waterLiters || 0) / 1000)) || [];

  const buildingComparisonData = {
    labels: comparisonLabels,
    datasets: [
      {
        label: 'Electricity (kWh)',
        data: comparisonElecData,
        backgroundColor: 'rgba(16, 185, 129, 0.85)',
        hoverBackgroundColor: '#34D399',
        borderRadius: 6,
        yAxisID: 'y',
      },
      {
        label: 'Water (kL)',
        data: comparisonWaterData,
        backgroundColor: 'rgba(6, 182, 212, 0.85)',
        hoverBackgroundColor: '#22D3EE',
        borderRadius: 6,
        yAxisID: 'y1',
      },
    ],
  };

  const electricityChartData = {
    labels: trendLabels,
    datasets: [
      {
        label: 'Actual Telemetry (kWh)',
        data: elecSeries,
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.16)',
        pointBackgroundColor: '#10B981',
        pointBorderColor: '#060B14',
        pointRadius: elecSeries.length === 1 ? 6 : 2.5,
        fill: true,
        tension: 0.38,
      },
      {
        label: 'Rolling Baseline Avg',
        data: elecBaselineSeries,
        borderColor: '#64748B',
        borderDash: [5, 5],
        pointRadius: 0,
        fill: false,
      },
    ],
  };

  const waterChartData = {
    labels: trendLabels,
    datasets: [
      {
        label: 'Water Intake (kL)',
        data: waterSeries,
        borderColor: '#06B6D4',
        backgroundColor: 'rgba(6, 182, 212, 0.16)',
        pointBackgroundColor: '#06B6D4',
        pointBorderColor: '#060B14',
        pointRadius: waterSeries.length === 1 ? 6 : 2.5,
        fill: true,
        tension: 0.38,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Command Terminal & Sustainability Overview"
        description="Real-time energy, water, carbon accounting, and building efficiency telemetry synced live with MongoDB Atlas."
        actions={
          <div className="flex items-center gap-2.5">
            <button
              onClick={loadDashboardData}
              className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0D1526] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/40 hover:bg-[#131E36] transition-colors cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-emerald-400 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Telemetry</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-400">
              <Calendar className="h-3.5 w-3.5" />
              <span className="font-mono text-[11px]">LIVE MONGODB CYCLE</span>
            </div>
          </div>
        }
      />

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 p-3.5 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Top Market-Style Ticker Strip + KPIs */}
      {loading && !summary ? (
        <SkeletonGrid count={6} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <StatCard
            title="Total Electricity"
            value={totalElec}
            unit="kWh"
            period={`${analytics?.electricityReadingsCount ?? 0} logged reads`}
            icon={Zap}
            color="amber"
          />
          <StatCard
            title="Total Water"
            value={Math.round(totalWater / 1000)}
            unit="kL"
            period={`${totalWater.toLocaleString()} L total`}
            icon={Droplets}
            color="sky"
          />
          <StatCard
            title="Sustainability"
            value={sustainabilityScore}
            unit="/ 100"
            period="Eco Index Score"
            icon={Compass}
            color="emerald"
          />
          <StatCard
            title="Carbon Footprint"
            value={netCarbonTons}
            unit="tCO2e"
            period="Monthly Estimate"
            icon={Leaf}
            color="teal"
          />
          <StatCard
            title="Active Alerts"
            value={activeAlertsCount}
            unit={`/ ${alerts.length}`}
            period="Unresolved Incidents"
            icon={AlertTriangle}
            color="rose"
          />
          <StatCard
            title="Facilities & Nodes"
            value={`${totalBuildingsCount} / ${totalMetersCount}`}
            unit="Blk/Mtr"
            period="100% Monitored"
            icon={Cpu}
            color="teal"
          />
        </div>
      )}

      {/* Monthly Saving Progress Banner (Real MongoDB SavingTarget) */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-[#0B2220] via-[#0C1D2D] to-[#0D1526] p-6 shadow-xl shadow-black/30">
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-500/10 blur-2xl" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400">
                <Sparkles className="h-4 w-4" />
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white">
                {primaryTarget ? primaryTarget.title : 'Campus Sustainability Conservation Goal'}
              </h3>
            </div>
            <p className="mt-1.5 text-xs text-slate-300 max-w-2xl">
              {primaryTarget ? (
                <>
                  Target reduction: <strong className="text-emerald-400 font-mono">{targetGoalPct}%</strong> | Current Progress:{' '}
                  <strong className="text-white font-mono">{currentProgressPct}%</strong> | Projected savings:{' '}
                  <strong className="text-teal-300 font-mono">{primaryTarget.estimatedFinancialSaving}</strong>
                </>
              ) : (
                'Define a saving target on the Saving Targets page to track reduction progress live.'
              )}
            </p>
          </div>
          <div className="min-w-64">
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span className="text-slate-300">Goal Completion Progress</span>
              <span className="font-mono text-emerald-400">{completionPct}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-900/90 border border-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-400 via-emerald-400 to-emerald-300 transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Consumption Trend Charts (Real MongoDB Time-Series) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card
          title="Electricity Consumption Trend"
          subtitle="Chronological daily telemetry (kWh) aggregated from MongoDB readings"
        >
          <div className="h-72 w-full">
            {trendLabels.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-500">
                No data available for selected period.
              </div>
            ) : (
              <Line
                data={electricityChartData}
                options={withChartTheme(defaultLineOptions, isDark)}
              />
            )}
          </div>
        </Card>

        <Card
          title="Water Intake & Reservoir Flow Trend"
          subtitle="Daily water volume (kL) aggregated from sub-meters"
        >
          <div className="h-72 w-full">
            {trendLabels.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-500">
                No data available for selected period.
              </div>
            ) : (
              <Line
                data={waterChartData}
                options={withChartTheme(defaultLineOptions, isDark)}
              />
            )}
          </div>
        </Card>
      </div>

      {/* Building-wise comparison & Recent alerts from MongoDB */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card
            title="Building-Wise Resource Distribution"
            subtitle="Side-by-side electricity (kWh) & water (kL) comparison from MongoDB Atlas"
            action={
              <Link to="/buildings" className="flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300">
                <span>View all buildings</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          >
            <div className="h-80 w-full">
              {comparisonLabels.length === 0 ? (
                <div className="flex h-full items-center justify-center text-xs text-slate-500">
                  No building comparison data available.
                </div>
              ) : (
                <Bar
                  data={buildingComparisonData}
                  options={withChartTheme(dualBarOptions, isDark)}
                />
              )}
            </div>
          </Card>
        </div>

        <div>
          <Card
            title="Recent Threshold Alerts"
            subtitle="Automated anomaly triggers"
            action={
              <Link to="/alerts" className="text-xs font-semibold text-emerald-400 hover:text-emerald-300">
                View all ({alerts.length})
              </Link>
            }
          >
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {alerts.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">No active alerts recorded.</p>
              ) : (
                alerts.slice(0, 4).map((alert) => (
                  <div
                    key={alert._id}
                    className="rounded-xl border border-slate-800/90 bg-[#131E36]/60 p-3.5 transition-all hover:border-slate-700"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            alert.alertType === 'Critical' ? 'bg-rose-500 shadow-xs shadow-rose-500' : 'bg-amber-400'
                          }`}
                        />
                        <span className="text-xs font-bold text-slate-200">{alert.category}</span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-400">{alert.alertType}</span>
                    </div>

                    <p className="mt-1.5 text-xs font-semibold text-white">{alert.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400 leading-normal line-clamp-2">{alert.message}</p>

                    <div className="mt-2.5 flex items-center justify-between border-t border-slate-800 pt-2 text-[10px]">
                      <span className="text-slate-400 font-mono">
                        Lim: {alert.thresholdLimit} | Act: <strong className="text-rose-400">{alert.actualValue}</strong>
                      </span>
                      <StatusBadge status={alert.status} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Building Performance Leaderboard Ticker Table */}
      <Card
        title="Building Performance & Conservation Index"
        subtitle="Live rankings & efficiency scores across campus blocks"
        action={
          <Link to="/leaderboard" className="flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300">
            <Trophy className="h-3.5 w-3.5" />
            <span>Full Leaderboard</span>
          </Link>
        }
      >
        {leaderboard.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">No building performance data recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-[#09101E] text-slate-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-semibold">Rank</th>
                  <th className="px-4 py-3 font-semibold">Building</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Eco Score</th>
                  <th className="px-4 py-3 font-semibold">Change / Savings</th>
                  <th className="px-4 py-3 font-semibold text-right">Badge</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300">
                {leaderboard.map((item) => (
                  <tr key={item.id} className="hover:bg-[#131E36]/60 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-white">{item.podium}</td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-white block">{item.name}</span>
                      <span className="font-mono text-[10px] text-slate-500">{item.code}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{item.category}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-emerald-400">{item.score}</span>
                        <div className="h-1.5 w-16 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${item.score}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-400">
                        <TrendingDown className="h-3 w-3" />
                        {item.reductionText}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-200">{item.badge}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
