import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Warehouse, AlertTriangle, Layers, PlusCircle, RefreshCw, CheckCircle2, Box, ArrowUpRight, ShieldAlert } from 'lucide-react';

export default function InventoryMonitoringPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedWarehouse, setSelectedWarehouse] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [restockingId, setRestockingId] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);

  const fetchAnalytics = async () => {
    try {
      const data = await api.getInventoryAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to load inventory analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleRestock = async (item) => {
    setRestockingId(item.id);
    setActionFeedback(null);
    try {
      const restockAmount = item.suggested_restock_qty > 0 ? item.suggested_restock_qty : 100;
      const res = await api.restockInventoryItem(item.id, restockAmount);
      setActionFeedback({
        type: 'success',
        message: `Purchase Order Issued! Restocked +${restockAmount} units for SKU '${item.sku}' at ${item.warehouse_location}. New quantity: ${res.new_quantity}.`,
      });
      await fetchAnalytics();
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: 'Failed to restock: ' + err.message,
      });
    } finally {
      setRestockingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-slate-400 text-sm">Evaluating Warehouse Stock & Reorder Points...</p>
        </div>
      </div>
    );
  }

  // Filter items based on selected warehouse & status filter
  let filteredItems = analytics ? analytics.items : [];
  if (selectedWarehouse !== 'All') {
    filteredItems = filteredItems.filter((i) => i.warehouse_id === selectedWarehouse);
  }
  if (statusFilter !== 'All') {
    filteredItems = filteredItems.filter((i) => i.flag === statusFilter);
  }

  const { summary, warehouse_metrics } = analytics;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Warehouse className="w-6 h-6 text-cyan-400" />
            Inventory & Warehouse Monitoring Tower
          </h2>
          <p className="text-xs text-slate-400">
            Real-time stock level tracking per SKU/warehouse, automated reorder alerts, overstock flags, and hub capacity utilization
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-rose-400" /> {summary.reorder_alerts} Reorder Alerts
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-amber-400" /> {summary.overstock_flags} Overstock Flags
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Total Inventory Units</p>
            <h3 className="text-2xl font-extrabold text-white mt-1">{summary.total_units.toLocaleString()}</h3>
            <p className="text-[11px] text-cyan-400 mt-0.5">{summary.total_skus} Active SKUs</p>
          </div>
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
            <Box className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Reorder Alerts</p>
            <h3 className="text-2xl font-extrabold text-rose-400 mt-1">{summary.reorder_alerts}</h3>
            <p className="text-[11px] text-rose-400/80 mt-0.5">Critical low stock thresholds</p>
          </div>
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400">
            <AlertTriangle className="w-6 h-6 animate-pulse" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Overstock / Dead-Stock</p>
            <h3 className="text-2xl font-extrabold text-amber-400 mt-1">{summary.overstock_flags}</h3>
            <p className="text-[11px] text-amber-400/80 mt-0.5">&gt;5x reorder point excess</p>
          </div>
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Healthy Stock SKUs</p>
            <h3 className="text-2xl font-extrabold text-emerald-400 mt-1">{summary.optimal_skus}</h3>
            <p className="text-[11px] text-emerald-400/80 mt-0.5">Balanced stock levels</p>
          </div>
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Warehouse Capacity Utilization Cards */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Warehouse className="w-4 h-4 text-cyan-400" />
          Warehouse Hub Capacity Utilization
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {warehouse_metrics.map((wh) => (
            <div key={wh.id} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white">{wh.location}</span>
                <span className="font-mono text-cyan-400 font-bold">{wh.utilization_pct}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    wh.utilization_pct > 80 ? 'bg-amber-400' : 'bg-cyan-400'
                  }`}
                  style={{ width: `${wh.utilization_pct}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>{wh.total_stored_units.toLocaleString()} / {wh.capacity.toLocaleString()} units</span>
                <span>{wh.item_count} SKUs</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Grid: SKU Inventory Table & Controls */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
        {/* Filters Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-300">Filter Hub:</span>
            <div className="flex flex-wrap gap-1.5 text-xs">
              <button
                onClick={() => setSelectedWarehouse('All')}
                className={`px-3 py-1 rounded-lg font-semibold text-xs ${
                  selectedWarehouse === 'All' ? 'bg-cyan-500 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800'
                }`}
              >
                All Hubs
              </button>

              {warehouse_metrics.map((wh) => (
                <button
                  key={wh.id}
                  onClick={() => setSelectedWarehouse(wh.id)}
                  className={`px-3 py-1 rounded-lg font-semibold text-xs ${
                    selectedWarehouse === wh.id ? 'bg-cyan-500 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}
                >
                  {wh.id}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-300">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1 text-xs font-bold text-cyan-300 focus:outline-none focus:border-cyan-500"
            >
              <option value="All">All Flags</option>
              <option value="Reorder Alert">Reorder Alerts Only</option>
              <option value="Overstock Flag">Overstock Flags Only</option>
              <option value="Dead-Stock Risk">Dead-Stock Risk Only</option>
              <option value="Optimal Stock">Optimal Stock Only</option>
            </select>
          </div>
        </div>

        {/* Inventory SKU Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 bg-slate-900/60 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-3">SKU Identifier</th>
                <th className="p-3">Warehouse Hub</th>
                <th className="p-3">Current Stock Level</th>
                <th className="p-3">Reorder Point</th>
                <th className="p-3">Health Flag</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredItems.map((item) => {
                const isRestocking = restockingId === item.id;
                const isLow = item.flag === 'Reorder Alert';
                const isOverstock = item.flag === 'Overstock Flag' || item.flag === 'Dead-Stock Risk';
                return (
                  <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono font-bold text-cyan-300">{item.sku}</td>
                    <td className="p-3 text-slate-300">
                      <div>{item.warehouse_location}</div>
                      <span className="text-[10px] text-slate-500 font-mono">{item.warehouse_id}</span>
                    </td>
                    <td className="p-3 font-mono font-bold text-white">
                      {item.quantity.toLocaleString()} units
                    </td>
                    <td className="p-3 font-mono text-slate-400">
                      {item.reorder_point.toLocaleString()} units
                    </td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border inline-flex items-center gap-1 ${
                        isLow ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' :
                        isOverstock ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                        'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      }`}>
                        {isLow && <AlertTriangle className="w-3 h-3 text-rose-400" />}
                        {item.flag}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {isLow ? (
                        <button
                          onClick={() => handleRestock(item)}
                          disabled={isRestocking}
                          className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold text-xs transition-all flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          {isRestocking ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <PlusCircle className="w-3.5 h-3.5" />}
                          Restock SKU (+{item.suggested_restock_qty || 100})
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-500 font-medium">Stock Sufficient</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
