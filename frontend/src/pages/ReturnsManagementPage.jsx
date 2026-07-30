import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { RotateCcw, Truck, DollarSign, MapPin, AlertCircle, CheckCircle2, Sparkles, RefreshCw, Layers } from 'lucide-react';

export default function ReturnsManagementPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [batchingReturnId, setBatchingReturnId] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);

  const fetchReturnsAnalytics = async () => {
    try {
      const data = await api.getReturnsAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to load returns analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturnsAnalytics();
  }, []);

  const handleApproveBatch = async (suggestion) => {
    setBatchingReturnId(suggestion.return_id);
    setActionFeedback(null);
    try {
      const res = await api.scheduleBatchedReturn(suggestion.return_id, suggestion.paired_shipment_id);
      setActionFeedback({
        type: 'success',
        message: `SUCCESS: Return ${suggestion.return_id} batched with delivery route ${suggestion.paired_shipment_id}! Saved ~$${suggestion.estimated_savings_usd} in reverse logistics cost.`,
      });
      await fetchReturnsAnalytics();
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: 'Failed to batch return: ' + err.message,
      });
    } finally {
      setBatchingReturnId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-slate-400 text-sm">Analyzing Reverse Logistics & Return Batching Routes...</p>
        </div>
      </div>
    );
  }

  const { summary, reason_breakdown, high_return_regions, batching_suggestions, returns } = analytics;

  let filteredReturns = returns;
  if (statusFilter !== 'All') {
    filteredReturns = filteredReturns.filter((r) => r.status === statusFilter);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <RotateCcw className="w-6 h-6 text-cyan-400" />
            Returns Management & Reverse Logistics Command
          </h2>
          <p className="text-xs text-slate-400">
            Track return requests linked to original shipments, flag high-return regions, and batch return pickups with active delivery routes
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 flex items-center gap-1.5">
            <DollarSign className="w-4 h-4 text-cyan-400" /> ${summary.total_potential_savings} Reverse Logistics Savings
          </span>
        </div>
      </div>

      {/* Action Feedback Banner */}
      {actionFeedback && (
        <div className={`p-4 rounded-2xl border text-xs flex items-center justify-between transition-all ${
          actionFeedback.type === 'success' ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-100' : 'bg-rose-500/20 border-rose-500/40 text-rose-100'
        }`}>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-bold">{actionFeedback.message}</span>
          </div>
          <button onClick={() => setActionFeedback(null)} className="text-slate-400 hover:text-white">
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Total Return Requests</p>
            <h3 className="text-2xl font-extrabold text-white mt-1">{summary.total_returns}</h3>
            <p className="text-[11px] text-cyan-400 mt-0.5">Linked to original shipments</p>
          </div>
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
            <RotateCcw className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Pending Pickups</p>
            <h3 className="text-2xl font-extrabold text-amber-400 mt-1">{summary.pending_pickups}</h3>
            <p className="text-[11px] text-amber-400/80 mt-0.5">Awaiting route batching</p>
          </div>
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
            <Truck className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">High-Return Clusters</p>
            <h3 className="text-2xl font-extrabold text-rose-400 mt-1">{summary.high_return_regions_count} Regions</h3>
            <p className="text-[11px] text-rose-400/80 mt-0.5">Flagged high-frequency zones</p>
          </div>
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Est. Batching Savings</p>
            <h3 className="text-2xl font-extrabold text-emerald-400 mt-1">${summary.total_potential_savings}</h3>
            <p className="text-[11px] text-emerald-400/80 mt-0.5">Consolidated route efficiency</p>
          </div>
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Smart Reverse Logistics Route-Batching Section */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            Smart Route-Batching Suggester (Return Pickups + Delivery Routes)
          </h3>
          <span className="text-[10px] font-mono text-cyan-400 font-bold">Reverse Logistics Optimizer</span>
        </div>

        {batching_suggestions.length === 0 ? (
          <p className="text-xs text-slate-400 p-4 text-center">No pending return pickups available for route batching.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {batching_suggestions.map((sug) => {
              const isProcessing = batchingReturnId === sug.return_id;
              return (
                <div key={sug.return_id} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-cyan-300 text-xs">{sug.return_id}</span>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      Saves ~${sug.estimated_savings_usd}
                    </span>
                  </div>

                  <p className="text-xs text-slate-200">{sug.recommendation}</p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px]">
                    <span className="text-slate-400">Paired Forward Route: <strong className="text-slate-200">{sug.paired_route}</strong></span>
                    <button
                      onClick={() => handleApproveBatch(sug)}
                      disabled={isProcessing}
                      className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs transition-all shadow-[0_0_10px_rgba(6,182,212,0.3)] flex items-center gap-1 cursor-pointer"
                    >
                      {isProcessing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Truck className="w-3.5 h-3.5" />}
                      Approve Batched Pickup
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Grid: High Return Breakdown & Returns List Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* High-Return Regions & Reasons (Left) */}
        <div className="lg:col-span-4 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">High-Return Clusters & Reasons</h3>

          {/* Reasons Breakdown */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-300">Return Reason Breakdown:</span>
            {Object.entries(reason_breakdown).map(([reason, count]) => (
              <div key={reason} className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-300">{reason}</span>
                <span className="font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                  {count} requests
                </span>
              </div>
            ))}
          </div>

          {/* Flagged Regions */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <span className="text-xs font-bold text-slate-300">Flagged High-Return Regions:</span>
            {high_return_regions.map((reg) => (
              <div key={reg.region} className="p-2.5 rounded-xl bg-rose-500/5 border border-rose-500/20 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-rose-300 font-semibold">
                  <MapPin className="w-3.5 h-3.5" />
                  {reg.region}
                </div>
                <span className="font-mono font-bold text-rose-400">{reg.return_count} Returns</span>
              </div>
            ))}
          </div>
        </div>

        {/* Returns Table (Right) */}
        <div className="lg:col-span-8 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white">Returns Telemetry Table</h3>
            <div className="flex gap-1.5 text-xs">
              {['All', 'Pending', 'Scheduled', 'In Transit', 'Completed'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                    statusFilter === st ? 'bg-cyan-500 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 bg-slate-900/60 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Return ID</th>
                  <th className="p-3">Linked Shipment</th>
                  <th className="p-3">Reason</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredReturns.map((ret) => (
                  <tr key={ret.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono font-bold text-cyan-300">{ret.id}</td>
                    <td className="p-3 font-mono text-slate-300">{ret.original_shipment_id}</td>
                    <td className="p-3 text-slate-200">{ret.reason}</td>
                    <td className="p-3 text-slate-400">{ret.location}</td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                        ret.status === 'Pending' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                        ret.status === 'Scheduled' ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' :
                        ret.status === 'In Transit' ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' :
                        'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      }`}>
                        {ret.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
