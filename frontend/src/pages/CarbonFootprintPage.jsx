import React, { useState, useEffect } from 'react';
import { PageHeader, Card, SkeletonGrid } from '../components/ui/Cards';
import api from '../services/api';
import { Leaf, Trees, ArrowDownRight, Compass, Info, Sliders } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import '../utils/chartSetup';
import { defaultBarOptions, withChartTheme } from '../utils/chartSetup';
import { useTheme } from '../context/ThemeContext';

export default function CarbonFootprintPage() {
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(true);
  const [carbonData, setCarbonData] = useState(null);
  const [error, setError] = useState('');

  const fetchCarbonData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/carbon/footprint');
      if (res.data?.success) {
        setCarbonData(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching carbon data:', err);
      setError(err.response?.data?.message || 'Failed to compute carbon footprint');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCarbonData();
  }, []);

  const emissionBySourceData = {
    labels: carbonData?.breakdown?.map((b) => `${b.source} (${b.percent}%)`) || [],
    datasets: [
      {
        label: 'Emissions (tCO2e)',
        data: carbonData?.breakdown?.map((b) => b.emissionsTCO2e) || [],
        backgroundColor: carbonData?.breakdown?.map((b) => b.color) || ['#10b981', '#f59e0b', '#06b6d4'],
        borderRadius: 6,
        minBarLength: 6,
      },
    ],
  };

  const scoreVal = carbonData?.sustainabilityScore ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="GHG & Carbon Footprint Accounting"
        description="Scope 1 (diesel fuel) & Scope 2 (grid electricity) equivalent CO2 metrics compliant with CEA India grid emission standards."
      />

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 p-3.5 text-xs text-rose-300">
          {error}
        </div>
      )}

      {loading && !carbonData ? (
        <SkeletonGrid count={3} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Metric 1 */}
          <div className="rounded-2xl border border-slate-800/85 bg-[#0D1526] p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Total Net Emissions
              </span>
              <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/25 p-2 text-emerald-400">
                <Leaf className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-white font-mono tabular-nums">
              {carbonData?.totalEmissionsTCO2e ?? '--'}
            </p>
            <span className="text-xs text-slate-400 font-medium">tCO2e / Month</span>
            <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              <ArrowDownRight className="h-4 w-4" />
              <span>Real-time estimate from MongoDB</span>
            </div>
          </div>

          {/* Metric 2 */}
          <div className="rounded-2xl border border-slate-800/85 bg-[#0D1526] p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Tree Planting Offset Equiv.
              </span>
              <div className="rounded-xl bg-teal-500/15 border border-teal-500/25 p-2 text-teal-400">
                <Trees className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-white font-mono tabular-nums">
              {carbonData?.treesNeededToOffset?.toLocaleString() ?? '--'}
            </p>
            <span className="text-xs text-slate-400 font-medium">Mature trees to sequester</span>
            <div className="mt-3 text-xs text-slate-500">
              Based on ~22 kg CO2 / tree / year absorption
            </div>
          </div>

          {/* Metric 3 */}
          <div className="rounded-2xl border border-slate-800/85 bg-[#0D1526] p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Campus Sustainability Score
              </span>
              <div className="rounded-xl bg-cyan-500/15 border border-cyan-500/25 p-2 text-cyan-400">
                <Compass className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-white font-mono tabular-nums">
              {scoreVal}
              <span className="text-lg text-slate-400 font-normal"> / 100</span>
            </p>
            <span className="text-xs text-slate-400 font-medium">Eco Efficiency Index</span>
            <div className="mt-3 flex items-center gap-2">
              <div className="h-2 flex-1 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-500"
                  style={{ width: `${scoreVal}%` }}
                />
              </div>
              <span className="text-xs font-bold font-mono text-emerald-400">
                {scoreVal >= 80 ? 'Tier A' : scoreVal >= 60 ? 'Tier B' : 'Tier C'}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Emissions Breakdown by Resource Source (tCO2e)">
          <div className="h-72">
            {carbonData?.breakdown?.length ? (
              <Bar data={emissionBySourceData} options={withChartTheme(defaultBarOptions, isDark)} />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-500">
                {loading ? 'Loading emissions breakdown chart...' : 'No data available for selected period.'}
              </div>
            )}
          </div>
        </Card>

        {/* Building-wise Attribution */}
        <Card title="Building-Wise Carbon Attribution">
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {!carbonData?.buildingAttribution?.length ? (
              <p className="py-12 text-center text-xs text-slate-500">No building attribution records found.</p>
            ) : (
              carbonData.buildingAttribution.map((b, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#09101E] border border-slate-800/80 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-bold font-mono text-xs">
                      {b.rating || 'A'}
                    </div>
                    <div>
                      <span className="font-bold text-white text-xs block">{b.building}</span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {b.code} • {b.kwh.toLocaleString()} kWh
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-white block font-mono tabular-nums">
                      {b.emissionsTCO2e} tCO2e
                    </span>
                    <span className="text-[10px] text-emerald-400 font-semibold font-mono">
                      {b.offsetTreesRequired} trees req.
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Configured Emission Factors & Disclaimer */}
      <div className="rounded-2xl border border-slate-800/85 bg-[#0D1526] p-5 shadow-lg">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
          <Sliders className="h-4 w-4 text-emerald-400" />
          <span>Configurable Grid & Fuel Emission Factors (CEA Standards)</span>
        </div>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl bg-[#09101E] p-3.5 border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Grid Electricity (Scope 2)</span>
            <strong className="text-white font-mono text-sm mt-0.5 inline-block">
              {carbonData?.emissionFactors?.gridEmissionFactorKgPerKwh ?? 0.82} kg CO2 / kWh
            </strong>
          </div>
          <div className="rounded-xl bg-[#09101E] p-3.5 border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Water Lifecycle Pumping</span>
            <strong className="text-white font-mono text-sm mt-0.5 inline-block">
              {carbonData?.emissionFactors?.waterEmissionFactorKgPerKL ?? 0.35} kg CO2 / kL
            </strong>
          </div>
          <div className="rounded-xl bg-[#09101E] p-3.5 border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Backup Diesel Generator</span>
            <strong className="text-white font-mono text-sm mt-0.5 inline-block">
              {carbonData?.emissionFactors?.dieselGeneratorKgPerLiter ?? 2.68} kg CO2 / Liter
            </strong>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
          <Info className="h-4 w-4 shrink-0 text-slate-500 mt-0.5" />
          <span>{carbonData?.disclaimer || 'All results are estimates based on standard GHG protocols.'}</span>
        </div>
      </div>
    </div>
  );
}
