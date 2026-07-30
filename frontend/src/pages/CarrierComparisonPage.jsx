import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Scale, Award, DollarSign, ShieldCheck, AlertOctagon, TrendingUp, RefreshCw, Sparkles, Filter } from 'lucide-react';

export default function CarrierComparisonPage() {
  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState('');
  const [comparisonData, setComparisonData] = useState(null);
  const [allRoutesData, setAllRoutesData] = useState([]);
  const [sortBy, setSortBy] = useState('composite'); // 'composite', 'on_time', 'cost', 'damage'
  const [loading, setLoading] = useState(true);

  const fetchInitialData = async () => {
    try {
      const [routesList, allRoutesComp] = await Promise.all([
        api.getRoutes(),
        api.getCarrierComparisonAllRoutes(),
      ]);

      setRoutes(routesList);
      setAllRoutesData(allRoutesComp);

      if (routesList.length > 0) {
        setSelectedRouteId(routesList[0].id);
      }
    } catch (err) {
      console.error('Failed to load initial carrier comparison data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchComparisonForRoute = async (routeId) => {
    try {
      const data = await api.getCarrierComparison(routeId);
      setComparisonData(data);
    } catch (err) {
      console.error('Failed to load comparison:', err);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedRouteId) {
      fetchComparisonForRoute(selectedRouteId);
    }
  }, [selectedRouteId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-slate-400 text-sm">Evaluating Carrier Multi-Criteria Benchmarks...</p>
        </div>
      </div>
    );
  }

  // Handle sorting logic for carrier list
  let sortedRankings = comparisonData ? [...comparisonData.rankings] : [];
  if (sortBy === 'on_time') {
    sortedRankings.sort((a, b) => b.on_time_rate - a.on_time_rate);
  } else if (sortBy === 'cost') {
    sortedRankings.sort((a, b) => a.avg_cost - b.avg_cost);
  } else if (sortBy === 'damage') {
    sortedRankings.sort((a, b) => a.damage_rate - b.damage_rate);
  } else {
    sortedRankings.sort((a, b) => b.composite_score - a.composite_score);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Scale className="w-6 h-6 text-cyan-400" />
            Carrier Comparison & Benchmarking Engine
          </h2>
          <p className="text-xs text-slate-400">
            Multi-criteria ranking evaluating 3PL vs In-House carrier performance per route (on-time rate, cost, damage rate)
          </p>
        </div>

        {/* Route Selector Dropdown */}
        <div className="flex items-center gap-3 glass-panel px-4 py-2 rounded-2xl border border-slate-800">
          <span className="text-xs font-bold text-slate-300 uppercase">Selected Corridor:</span>
          <select
            value={selectedRouteId}
            onChange={(e) => setSelectedRouteId(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs font-bold text-cyan-300 focus:outline-none focus:border-cyan-500"
          >
            {routes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id}: {r.origin} → {r.destination} ({r.distance} km)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Formatted Head-to-Head Insight Hero Banner */}
      {comparisonData && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-cyan-900/40 via-slate-900 to-indigo-900/40 border border-cyan-500/30 shadow-[0_0_25px_rgba(6,182,212,0.15)] flex items-start gap-4">
          <div className="p-3 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shrink-0 mt-0.5">
            <Sparkles className="w-6 h-6 animate-pulse text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                AI Carrier Benchmark Output
              </span>
              <span className="text-xs text-slate-400">{comparisonData.route_name}</span>
            </div>
            {/* Formatted spec output highlight */}
            <h3 className="text-lg font-extrabold text-white tracking-wide mt-1">
              "{comparisonData.formatted_insight}"
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Top Ranked Partner: <strong className="text-cyan-300">{comparisonData.top_carrier.name}</strong> ({comparisonData.top_carrier.type}) with a Composite Score of {comparisonData.top_carrier.composite_score}/100.
            </p>
          </div>
        </div>
      )}

      {/* Main Content Grid: Detailed Rankings (Left) & All Corridors Overview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Ranked Carrier Matrix */}
        <div className="lg:col-span-8 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-cyan-400" />
              Carrier Performance Ranking Matrix
            </h3>

            {/* Sorting Tabs */}
            <div className="flex items-center gap-1.5 text-xs bg-slate-900 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setSortBy('composite')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  sortBy === 'composite' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Composite Score
              </button>
              <button
                onClick={() => setSortBy('on_time')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  sortBy === 'on_time' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                On-Time Rate
              </button>
              <button
                onClick={() => setSortBy('cost')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  sortBy === 'cost' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Lowest Cost
              </button>
              <button
                onClick={() => setSortBy('damage')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  sortBy === 'damage' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Lowest Damage
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 bg-slate-900/60 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Rank</th>
                  <th className="p-3">Carrier Partner</th>
                  <th className="p-3">On-Time Rate</th>
                  <th className="p-3">Avg Shipping Cost</th>
                  <th className="p-3">Damage Rate</th>
                  <th className="p-3">Composite Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {sortedRankings.map((c, index) => (
                  <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3">
                      <span className={`w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs ${
                        index === 0 ? 'bg-amber-400 text-slate-950 font-extrabold shadow-[0_0_10px_#fbbf24]' :
                        index === 1 ? 'bg-slate-300 text-slate-950 font-bold' :
                        index === 2 ? 'bg-amber-700 text-amber-100 font-bold' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {index + 1}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="font-bold text-white">{c.name}</div>
                      <span className="text-[10px] text-slate-400 font-mono uppercase">{c.type} • {c.id}</span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-emerald-400 h-full rounded-full" style={{ width: `${c.on_time_pct}%` }} />
                        </div>
                        <span className="font-mono text-emerald-400 font-bold">{c.on_time_pct}%</span>
                      </div>
                    </td>
                    <td className="p-3 font-mono text-slate-200 font-bold">
                      ${c.avg_cost}
                    </td>
                    <td className="p-3 font-mono text-slate-300">
                      {c.damage_pct}%
                    </td>
                    <td className="p-3">
                      <span className="font-mono font-extrabold text-cyan-300 text-sm">
                        {c.composite_score}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* All Routes Comparison Digest */}
        <div className="lg:col-span-4 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center justify-between border-b border-slate-800 pb-3">
            <span>Corridor Benchmark Summary</span>
            <TrendingUp className="w-4 h-4 text-cyan-400" />
          </h3>

          <div className="space-y-3">
            {allRoutesData.map((item) => (
              <div
                key={item.route_id}
                onClick={() => setSelectedRouteId(item.route_id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                  selectedRouteId === item.route_id
                    ? 'border-cyan-500 bg-cyan-500/10'
                    : 'border-slate-800/80 bg-slate-900/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-white">{item.origin} → {item.destination}</span>
                  <span className="text-[10px] font-mono text-cyan-400 font-bold">{item.distance} km</span>
                </div>
                <p className="text-[11px] text-slate-300 italic mb-1.5">"{item.formatted_insight}"</p>
                <div className="text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Top Partner: <strong className="text-slate-200">{item.top_carrier.name}</strong></span>
                  <span className="text-emerald-400 font-mono font-bold">{item.top_carrier.on_time_pct}% On-Time</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
