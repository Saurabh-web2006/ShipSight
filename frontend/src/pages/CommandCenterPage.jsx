import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import ShipmentMap from '../components/ShipmentMap';
import {
  ShieldAlert,
  Truck,
  AlertTriangle,
  Warehouse,
  RotateCcw,
  Award,
  Clock,
  CheckCircle2,
  Package,
  RefreshCw,
  Sparkles,
  MapPin,
  TrendingUp,
} from 'lucide-react';

export default function CommandCenterPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [lastRefreshed, setLastRefreshed] = useState(null);

  const fetchCommandCenter = async () => {
    try {
      const summary = await api.getCommandCenterSummary();
      setData(summary);
      setLastRefreshed(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Failed to load Command Center summary:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommandCenter();
    const interval = setInterval(fetchCommandCenter, 3000);
    return () => clearInterval(interval);
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-10 h-10 text-cyan-400 animate-spin" />
          <p className="text-slate-400 text-sm font-semibold tracking-wide">
            Initializing Master Control Tower Telemetry...
          </p>
        </div>
      </div>
    );
  }

  const { metrics, shipments_at_risk, active_exceptions, inventory_alerts, all_shipments } = data;

  return (
    <div className="space-y-6">
      {/* Top Hero Telemetry Strip (10 Required Spec Metrics) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* 1. On-Time Delivery Rate */}
        <div className="glass-card p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">On-Time Rate</p>
            <h4 className="text-xl font-extrabold text-emerald-400 mt-0.5">{metrics.on_time_rate_pct}%</h4>
            <span className="text-[10px] text-emerald-400/80 font-medium">Fleet average</span>
          </div>
          <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* 2. Average Delay Time */}
        <div className="glass-card p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Avg Delay Time</p>
            <h4 className="text-xl font-extrabold text-rose-400 mt-0.5">{metrics.avg_delay_time_hours} hrs</h4>
            <span className="text-[10px] text-rose-400/80 font-medium">Delayed routes</span>
          </div>
          <div className="p-2 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* 3. Top Carrier This Week */}
        <div className="glass-card p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Top Carrier Partner</p>
            <h4 className="text-sm font-extrabold text-cyan-300 mt-0.5 truncate max-w-[100px]">{metrics.top_carrier_name}</h4>
            <span className="text-[10px] text-cyan-400 font-mono">{metrics.top_carrier_on_time_pct}% On-Time</span>
          </div>
          <div className="p-2 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
            <Award className="w-5 h-5" />
          </div>
        </div>

        {/* 4. Today's Return Volume */}
        <div className="glass-card p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Today's Returns</p>
            <h4 className="text-xl font-extrabold text-amber-400 mt-0.5">{metrics.todays_returns_volume} Orders</h4>
            <span className="text-[10px] text-amber-400/80 font-medium">Reverse logistics</span>
          </div>
          <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
            <RotateCcw className="w-5 h-5" />
          </div>
        </div>

        {/* 5. Fleet Utilization % */}
        <div className="glass-card p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Fleet Utilization</p>
            <h4 className="text-xl font-extrabold text-indigo-400 mt-0.5">{metrics.fleet_utilization_pct}%</h4>
            <span className="text-[10px] text-indigo-400/80 font-medium">Capacity deployed</span>
          </div>
          <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* 6. Active Vehicles */}
        <div className="glass-card p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Active Vehicles</p>
            <h4 className="text-xl font-extrabold text-white mt-0.5">{metrics.active_vehicles_count} / {metrics.total_vehicles_count}</h4>
            <span className="text-[10px] text-slate-400 font-medium">On-road units</span>
          </div>
          <div className="p-2 bg-slate-800 border border-slate-700 rounded-xl text-white">
            <Truck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Central Section: Live Map of All Shipments (Left) & Risk / Exception Panels (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Leaflet Master Live Map */}
        <div className="lg:col-span-7 flex flex-col h-[560px]">
          <div className="glass-panel p-3 rounded-t-2xl border-t border-x border-slate-800 flex items-center justify-between">
            <h3 className="text-xs font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyan-400" />
              Live Telemetry Map of All Shipments ({all_shipments.length})
            </h3>
            <span className="text-[10px] text-slate-500 font-mono">Refreshed: {lastRefreshed}</span>
          </div>
          <div className="flex-1">
            <ShipmentMap
              shipments={all_shipments}
              selectedShipment={selectedShipment}
              onSelectShipment={(s) => setSelectedShipment(s)}
            />
          </div>
        </div>

        {/* Control Panels Column */}
        <div className="lg:col-span-5 space-y-4 flex flex-col h-[560px] overflow-y-auto pr-1">
          {/* Panel 1: Shipments at Risk */}
          <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h4 className="text-xs font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                Shipments at Risk ({metrics.shipments_at_risk_count})
              </h4>
              <span className="text-[10px] text-rose-400 font-mono font-bold">AI Advisory Alert</span>
            </div>

            <div className="space-y-2">
              {shipments_at_risk.length === 0 ? (
                <p className="text-xs text-slate-400">All shipments on schedule.</p>
              ) : (
                shipments_at_risk.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => setSelectedShipment(s)}
                    className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/20 hover:border-rose-500/40 transition-all cursor-pointer space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-rose-300">{s.id}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        {s.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 font-medium">
                      {s.origin} → {s.destination} ({s.carrier_name})
                    </p>
                    <p className="text-[10px] text-slate-400">{s.reason}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Panel 2: Active System Exceptions */}
          <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h4 className="text-xs font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                Active Exceptions ({metrics.active_exceptions_count})
              </h4>
            </div>

            <div className="space-y-2">
              {active_exceptions.length === 0 ? (
                <p className="text-xs text-slate-400">No active system exceptions.</p>
              ) : (
                active_exceptions.map((ex) => (
                  <div key={ex.id} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-300">{ex.type}</span>
                      <span className="font-mono text-[10px] text-slate-400">{ex.entity_id}</span>
                    </div>
                    <p className="text-[10px] text-slate-300">{ex.suggested_action}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Panel 3: Inventory Reorder Alerts */}
          <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h4 className="text-xs font-bold text-white flex items-center gap-2">
                <Warehouse className="w-4 h-4 text-cyan-400" />
                Inventory Stockout Alerts ({metrics.inventory_alerts_count})
              </h4>
            </div>

            <div className="space-y-2">
              {inventory_alerts.length === 0 ? (
                <p className="text-xs text-slate-400">All SKU stock levels optimal.</p>
              ) : (
                inventory_alerts.map((inv) => (
                  <div key={inv.id} className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono font-bold text-cyan-300">{inv.sku}</span>
                      <span className="text-[10px] text-slate-400 block">{inv.warehouse_location}</span>
                    </div>
                    <span className="font-mono font-bold text-rose-400 bg-rose-500/10 px-2 py-1 rounded-md border border-rose-500/20">
                      {inv.quantity} / {inv.reorder_point} units
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
