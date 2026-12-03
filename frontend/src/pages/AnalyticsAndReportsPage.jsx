import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader, Card, SkeletonGrid } from '../components/ui/Cards';
import { Line, Bar } from 'react-chartjs-2';
import '../utils/chartSetup';
import { dualLineOptions, dualBarOptions, defaultLineOptions, withChartTheme } from '../utils/chartSetup';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { Download } from 'lucide-react';

export default function AnalyticsAndReportsPage() {
  const { isDark } = useTheme();
  const [analytics, setAnalytics] = useState(null);
  const [buildings, setBuildings] = useState([]);
  const [meters, setMeters] = useState([]);
  const [selectedBuilding, setSelectedBuilding] = useState('All');
  const [selectedMeter, setSelectedMeter] = useState('');
  const [period, setPeriod] = useState('7days');
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedBuilding !== 'All') params.buildingId = selectedBuilding;
      if (selectedMeter) params.meterId = selectedMeter;
      params.period = period;

      const [aRes, bRes, mRes] = await Promise.all([
        api.get('/readings/analytics', { params }),
        api.get('/buildings'),
        api.get('/meters'),
      ]);

      if (aRes.data?.success) setAnalytics(aRes.data.data);
      if (bRes.data?.success) setBuildings(bRes.data.data);
      if (mRes.data?.success) setMeters(mRes.data.data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [selectedBuilding, selectedMeter, period]);

  // Building comparison from MongoDB
  const filteredComparison = useMemo(() => {
    const list = analytics?.buildingComparison || [];
    if (selectedBuilding === 'All') return list;
    return list.filter((b) => b.buildingId === selectedBuilding);
  }, [analytics, selectedBuilding]);

  const comparisonLabels = filteredComparison.map((b) => b.code || b.name);
  const comparisonElecData = filteredComparison.map((b) => b.electricityKwh);
  const comparisonWaterData = filteredComparison.map((b) => +((b.waterLiters || 0) / 1000).toFixed(2));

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

  // Determine selected meter type (if a specific meter is chosen)
  const selectedMeterObj = useMemo(
    () => meters.find((m) => m.meterId === selectedMeter) || null,
    [meters, selectedMeter]
  );
  const selectedMeterType = selectedMeterObj?.meterType || null; // 'Electricity' | 'Water' | null

  // Real MongoDB server-aggregated chronological time-series
  const { trendLabels, trendElec, trendWater } = useMemo(() => {
    const series = analytics?.timeSeries || [];

    const formatBucketLabel = (bucket) => {
      if (!bucket) return '';
      if (period === 'daily' && bucket.includes(' ')) {
        const [datePart, timePart] = bucket.split(' ');
        const dayStr = new Date(`${datePart}T00:00:00`).toLocaleDateString(undefined, {
          day: 'numeric',
          month: 'short',
        });
        return `${dayStr} ${timePart}`;
      }
      return new Date(`${bucket}T00:00:00`).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
    };

    return {
      trendLabels: series.map((item) => formatBucketLabel(item.bucket)),
      trendElec: series.map((item) => Math.round(item.electricityKwh || 0)),
      trendWater: series.map((item) => +(item.waterKL || 0).toFixed(2)),
    };
  }, [analytics, period]);

  const pointRadiusValue = trendLabels.length === 1 ? 6 : 3;

  const dailyTrendData = useMemo(() => {
    const datasets = [];
    if (!selectedMeterType || selectedMeterType === 'Electricity') {
      datasets.push({
        label: 'Electricity Usage (kWh)',
        data: trendElec,
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.14)',
        pointBackgroundColor: '#10B981',
        pointBorderColor: '#060B14',
        pointRadius: pointRadiusValue,
        fill: true,
        tension: 0.35,
        yAxisID: 'y',
      });
    }
    if (!selectedMeterType || selectedMeterType === 'Water') {
      datasets.push({
        label: 'Water Intake (kL)',
        data: trendWater,
        borderColor: '#06B6D4',
        backgroundColor: 'rgba(6, 182, 212, 0.14)',
        pointBackgroundColor: '#06B6D4',
        pointBorderColor: '#060B14',
        pointRadius: pointRadiusValue,
        fill: true,
        tension: 0.35,
        yAxisID: selectedMeterType === 'Water' ? 'y' : 'y1',
      });
    }
    return { labels: trendLabels, datasets };
  }, [trendLabels, trendElec, trendWater, selectedMeterType, pointRadiusValue]);

  const trendChartOptions = useMemo(() => {
    if (!selectedMeterType) return dualLineOptions;
    return {
      ...defaultLineOptions,
      scales: {
        ...defaultLineOptions.scales,
        y: {
          ...defaultLineOptions.scales.y,
          title: {
            display: true,
            text: selectedMeterType === 'Electricity' ? 'Electricity (kWh)' : 'Water (kL)',
            color: selectedMeterType === 'Electricity' ? '#34D399' : '#22D3EE',
            font: { family: "'Inter', sans-serif", size: 10, weight: '600' },
          },
        },
      },
    };
  }, [selectedMeterType]);

  // Meters scoped to currently selected building
  const availableMeters = useMemo(() => {
    if (selectedBuilding === 'All') return meters;
    return meters.filter((m) => (m.building?._id || m.building) === selectedBuilding);
  }, [meters, selectedBuilding]);

  const handleBuildingChange = (buildingId) => {
    setSelectedBuilding(buildingId);
    if (buildingId !== 'All' && selectedMeter) {
      const m = meters.find((item) => item.meterId === selectedMeter);
      if (m && (m.building?._id || m.building) !== buildingId) {
        setSelectedMeter('');
      }
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Energy & Water Analytics"
        description="Comprehensive daily, weekly and monthly consumption trends with building-wise comparisons (MongoDB Connected)."
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Export PDF Audit</span>
            </button>
          </div>
        }
      />

      {/* KPI highlight row from real DB aggregations */}
      {loading && !analytics ? (
        <SkeletonGrid count={3} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800/85 bg-[#0D1526] p-5 shadow-lg">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Total Calculated Electricity
            </span>
            <p className="mt-1.5 text-2xl font-bold font-mono text-white tabular-nums">
              {analytics?.totalElectricityKwh?.toLocaleString() || 0}{' '}
              <span className="text-xs text-amber-400 font-semibold">kWh</span>
            </p>
            <span className="text-xs text-emerald-400 font-semibold mt-1 inline-block">
              {analytics?.electricityReadingsCount || 0} telemetry readings logged
            </span>
          </div>
          <div className="rounded-2xl border border-slate-800/85 bg-[#0D1526] p-5 shadow-lg">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Total Calculated Water
            </span>
            <p className="mt-1.5 text-2xl font-bold font-mono text-cyan-400 tabular-nums">
              {analytics?.totalWaterLiters?.toLocaleString() || 0}{' '}
              <span className="text-xs text-slate-400 font-semibold">Liters</span>
            </p>
            <span className="text-xs text-cyan-300 font-semibold mt-1 inline-block">
              {analytics?.waterReadingsCount || 0} flow telemetry logs recorded
            </span>
          </div>
          <div className="rounded-2xl border border-slate-800/85 bg-[#0D1526] p-5 shadow-lg">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Facilities Under Audit
            </span>
            <p className="mt-1.5 text-2xl font-bold font-mono text-teal-400 tabular-nums">
              {buildings.length} Campus Blocks
            </p>
            <span className="text-xs text-slate-300 font-semibold mt-1 inline-block">
              {meters.length} Smart IoT Meters Monitored
            </span>
          </div>
        </div>
      )}

      {/* Filters bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/85 bg-[#0D1526] p-4 shadow-lg text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-300">Building:</span>
            <select
              value={selectedBuilding}
              onChange={(e) => handleBuildingChange(e.target.value)}
              className="rounded-xl border border-slate-800 bg-[#131E36] p-2 text-xs text-white focus:border-emerald-500/60 focus:outline-none"
            >
              <option value="All">All Buildings</option>
              {buildings.map((b) => (
                <option key={b._id} value={b._id}>{b.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-300">Meter:</span>
            <select
              value={selectedMeter}
              onChange={(e) => setSelectedMeter(e.target.value)}
              className="rounded-xl border border-slate-800 bg-[#131E36] p-2 text-xs font-mono text-white focus:border-emerald-500/60 focus:outline-none"
            >
              <option value="">All Meters</option>
              {availableMeters.map((m) => (
                <option key={m._id} value={m.meterId}>{m.meterId} - {m.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#09101E] p-1">
          {[
            { key: 'daily', label: 'Daily (24h)' },
            { key: '7days', label: 'Weekly (7D)' },
            { key: 'monthly', label: 'Monthly (30D)' },
          ].map((p) => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className={`rounded-lg px-3.5 py-1.5 font-semibold uppercase text-[10px] tracking-wider cursor-pointer transition-all ${
                period === p.key
                  ? 'bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Real Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card
          title="Building-Wise Resource Distribution"
          subtitle="Side-by-side electricity (kWh) & water (kL) across campus blocks (Live MongoDB Data)"
        >
          <div className="h-72 w-full">
            {comparisonLabels.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-500">
                No data available for selected period.
              </div>
            ) : (
              <Bar data={buildingComparisonData} options={withChartTheme(dualBarOptions, isDark)} />
            )}
          </div>
        </Card>

        <Card
          title="Consumption Trend (Filtered Period)"
          subtitle={
            period === 'daily'
              ? 'Hourly consumption breakdown across last 24 hours (MongoDB Data)'
              : period === '7days'
              ? 'Daily consumption trend over the last 7 days (MongoDB Data)'
              : 'Daily consumption trend over the last 30 days (MongoDB Data)'
          }
        >
          <div className="h-72 w-full">
            {trendLabels.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-500">
                No data available for selected period.
              </div>
            ) : (
              <Line data={dailyTrendData} options={withChartTheme(trendChartOptions, isDark)} />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
