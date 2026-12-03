import React, { useState, useEffect } from 'react';
import { PageHeader, SkeletonGrid } from '../components/ui/Cards';
import api from '../services/api';
import { Trophy, Sparkles, Building2, TrendingDown } from 'lucide-react';

export default function EcoLeaderboardPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/leaderboard/dynamic');
      if (res.data?.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const topThree = data?.leaderboard?.slice(0, 3) || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Eco Campus Leaderboard & Competitions"
        description="Gamified sustainability ranking between hostels, academic blocks and dining messes comparing month-on-month conservation."
        actions={
          <div className="flex items-center gap-2 rounded-xl bg-amber-500/15 border border-amber-500/35 px-3.5 py-2 text-xs font-bold text-amber-300">
            <Trophy className="h-4 w-4 text-amber-400" />
            <span>{data?.competitionMonth || 'Current Month'} League</span>
          </div>
        }
      />

      {/* Top 3 podium highlight */}
      {loading ? (
        <SkeletonGrid count={3} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {topThree.map((item, idx) => {
            const borders = [
              'border-amber-500/45 bg-gradient-to-b from-amber-500/15 to-[#0D1526] shadow-amber-500/10',
              'border-slate-500/45 bg-gradient-to-b from-slate-500/15 to-[#0D1526]',
              'border-orange-500/45 bg-gradient-to-b from-orange-500/15 to-[#0D1526]',
            ];

            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-6 text-center ${borders[idx]} shadow-xl transition-all hover:-translate-y-0.5`}
              >
                <span className="text-xs font-extrabold uppercase tracking-widest text-slate-300 block">
                  {item.podium}
                </span>
                <h3 className="mt-2.5 text-lg font-bold text-white">{item.name}</h3>
                <span className="text-[11px] font-mono text-slate-400 block mt-0.5">
                  {item.code} • {item.category}
                </span>

                <div className="my-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-1 text-xs font-bold text-emerald-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span className="font-mono">{item.reductionText} Consumption</span>
                </div>

                <p className="text-xs text-slate-400">
                  Sustainability Score:{' '}
                  <strong className="text-white text-sm font-mono">{item.score}/100</strong>
                </p>

                <div className="mt-4 pt-3 border-t border-slate-800 text-xs font-bold text-slate-200">
                  {item.badge}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Leaderboard Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800/85 bg-[#0D1526] shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-[#09101E] text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-6 py-3.5 font-semibold">Rank</th>
                <th className="px-6 py-3.5 font-semibold">Facility / Hostel Block</th>
                <th className="px-6 py-3.5 font-semibold">Category</th>
                <th className="px-6 py-3.5 font-semibold">Eco Score</th>
                <th className="px-6 py-3.5 font-semibold">Saving Percentage</th>
                <th className="px-6 py-3.5 font-semibold">Achievement Badge</th>
                <th className="px-6 py-3.5 font-semibold text-right">Position</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-8 text-slate-500">Loading rankings from MongoDB...</td>
                </tr>
              ) : data?.leaderboard?.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-8 text-slate-500">No building data available.</td>
                </tr>
              ) : (
                data?.leaderboard?.map((item) => (
                  <tr key={item.id} className="hover:bg-[#131E36]/60 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-white">
                      {item.rank <= 3 ? item.podium.split(' ')[0] : `#${item.rank}`}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 font-bold text-xs">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <div>
                          <span className="font-bold text-white block">{item.name}</span>
                          <span className="text-[11px] text-slate-400 font-mono">{item.code}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-300 font-medium">{item.category}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-emerald-400 font-mono">{item.score}</span>
                        <div className="h-1.5 w-16 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${item.score}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 font-mono text-xs font-bold text-emerald-400">
                        <TrendingDown className="h-3 w-3" />
                        {item.reductionText}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-200">{item.badge}</td>
                    <td className="px-6 py-4 text-right font-bold text-white font-mono">
                      {item.podium}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
