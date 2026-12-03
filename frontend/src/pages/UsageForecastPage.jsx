import React, { useState, useEffect } from 'react';
import { PageHeader, Card, SkeletonGrid } from '../components/ui/Cards';
import api from '../services/api';
import { Line } from 'react-chartjs-2';
import '../utils/chartSetup';
import { defaultLineOptions, withChartTheme } from '../utils/chartSetup';
import { useTheme } from '../context/ThemeContext';
import { TrendingUp, Info, Zap, Droplets } from 'lucide-react';

export default function UsageForecastPage() {
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(true);
  const [forecast, setForecast] = useState(null);
  const [error, setError] = useState('');

  const fetchForecast = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/forecast/predictive');
      if (res.data?.success) {
        setForecast(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching forecast:', err);
      setError(err.response?.data?.message || 'Failed to generate predictive forecast');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast();
  }, []);

  const elecDaily = forecast?.electricity?.dailyForecast || [];
  const waterDaily = forecast?.water?.dailyForecast || [];

  const elecChartData = {
    labels: elecDaily.map((d) => d.day),
    datasets: [
      {
        label: 'Predicted Active Energy (kWh)',
        data: elecDaily.map((d) => d.predictedValue),
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.16)',
        pointBackgroundColor: '#10B981',
        pointBorderColor: '#060B14',
        pointRadius: elecDaily.length === 1 ? 6 : 3,
        borderDash: [5, 4],
        fill: true,
        tension: 0.35,
      },
    ],
  };

  const waterChartData = {
    labels: waterDaily.map((d) => d.day),
    datasets: [
      {
        label: 'Predicted Water Flow (kL)',
        data: waterDaily.map((d) => d.predictedValue),
        borderColor: '#06B6D4',
        backgroundColor: 'rgba(6, 182, 212, 0.16)',
        pointBackgroundColor: '#06B6D4',
        pointBorderColor: '#060B14',
        pointRadius: waterDaily.length === 1 ? 6 : 3,
        borderDash: [5, 4],
        fill: true,
        tension: 0.35,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usage Forecast & Capacity Projections"
        description="Explainable 5-day moving average statistical forecast comparing next month predictions with previous historical baselines."
      />

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 p-3.5 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Top 3 Summary Cards */}
      {loading && !forecast ? (
        <SkeletonGrid count={3} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800/85 bg-[#0D1526] p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Next Month Electricity Projection
              </span>
              <div className="rounded-xl bg-amber-500/15 border border-amber-500/25 p-2 text-amber-400">
                <Zap className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2.5 text-2xl font-black text-white font-mono tabular-nums">
              {forecast?.electricity?.nextMonthPredicted?.toLocaleString() ?? '--'} kWh
            </p>
            <div className="mt-2 text-xs text-slate-400">
              Previous Month:{' '}
              <strong className="text-slate-200 font-mono">
                {forecast?.electricity?.previousMonthActual?.toLocaleString() ?? '--'} kWh
              </strong>
            </div>
            <span className="inline-block mt-2 text-xs font-bold font-mono text-emerald-400">
              {forecast?.electricity?.differencePercent ?? 0}% change expected
            </span>
          </div>

          <div className="rounded-2xl border border-slate-800/85 bg-[#0D1526] p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Next Month Water Demand Projection
              </span>
              <div className="rounded-xl bg-cyan-500/15 border border-cyan-500/25 p-2 text-cyan-400">
                <Droplets className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2.5 text-2xl font-black text-white font-mono tabular-nums">
              {forecast?.water?.nextMonthPredicted?.toLocaleString() ?? '--'} kL
            </p>
            <div className="mt-2 text-xs text-slate-400">
              Previous Month:{' '}
              <strong className="text-slate-200 font-mono">
                {forecast?.water?.previousMonthActual?.toLocaleString() ?? '--'} kL
              </strong>
            </div>
            <span className="inline-block mt-2 text-xs font-bold font-mono text-cyan-400">
              {forecast?.water?.differencePercent ?? 0}% change expected
            </span>
          </div>

          <div className="rounded-2xl border border-slate-800/85 bg-[#0D1526] p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Forecasting Model & Method
              </span>
              <div className="rounded-xl bg-teal-500/15 border border-teal-500/25 p-2 text-teal-400">
                <TrendingUp className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2.5 text-lg font-bold text-white">Moving Average (SMA)</p>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Rolling window algorithm factoring weekend occupancy drops (-35%) without external paid APIs.
            </p>
            <span className="inline-block mt-2.5 text-[11px] font-bold text-teal-300 bg-teal-500/15 border border-teal-500/30 px-2.5 py-0.5 rounded-md">
              100% Explainable
            </span>
          </div>
        </div>
      )}

      {/* Daily Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Predicted 7-Day Electricity Pattern (kWh)">
          <div className="h-72">
            {elecDaily.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-500">
                {loading ? 'Loading electricity forecast curve...' : 'No data available for selected period.'}
              </div>
            ) : (
              <Line data={elecChartData} options={withChartTheme(defaultLineOptions, isDark)} />
            )}
          </div>
        </Card>

        <Card title="Predicted 7-Day Water Reservoir Inflow (kL)">
          <div className="h-72">
            {waterDaily.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-500">
                {loading ? 'Loading water forecast curve...' : 'No data available for selected period.'}
              </div>
            ) : (
              <Line data={waterChartData} options={withChartTheme(defaultLineOptions, isDark)} />
            )}
          </div>
        </Card>
      </div>

      {/* Transparency & Disclaimer Box */}
      <div className="rounded-2xl border border-slate-800/85 bg-[#0D1526] p-5 shadow-lg">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
          <Info className="h-4 w-4 text-emerald-400" />
          <span>Forecasting Methodology & Transparency Notice</span>
        </div>
        <p className="mt-2 text-xs text-slate-300 leading-relaxed">
          {forecast?.methodology || 'Explainable 5-Day Simple Moving Average (SMA) with campus weekend occupancy attenuation.'}
        </p>
        <div className="mt-3 rounded-xl bg-[#09101E] p-3 text-[11px] text-slate-400 border border-slate-800">
          <strong className="text-slate-200">Disclaimer:</strong>{' '}
          {forecast?.disclaimer ||
            'All predictive values are statistical estimates based on historical rolling consumption and academic calendars. No third-party or paid AI APIs required.'}
        </div>
      </div>
    </div>
  );
}
