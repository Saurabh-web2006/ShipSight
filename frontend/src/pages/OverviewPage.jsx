import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Package, Truck, Warehouse, AlertTriangle, RotateCcw, Bell, Shield, MapPin, CheckCircle, RefreshCw } from 'lucide-react';

export default function OverviewPage({ onStepSimulator }) {
  const [data, setData] = useState({
    shipments: [],
    carriers: [],
    inventory: [],
    vehicles: [],
    drivers: [],
    warehouses: [],
    routes: [],
    returns: [],
    exceptions: [],
    notifications: [],
  });

  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadAllData = async () => {
    try {
      const results = await Promise.allSettled([
        api.getShipments(),
        api.getCarriers(),
        api.getInventory(),
        api.getVehicles(),
        api.getDrivers(),
        api.getWarehouses(),
        api.getRoutes(),
        api.getReturns(),
        api.getExceptions(),
        api.getNotifications(),
      ]);

      const getValue = (res, fallback = []) => (res.status === 'fulfilled' ? res.value : fallback);

      setData({
        shipments: getValue(results[0]),
        carriers: getValue(results[1]),
        inventory: getValue(results[2]),
        vehicles: getValue(results[3]),
        drivers: getValue(results[4]),
        warehouses: getValue(results[5]),
        routes: getValue(results[6]),
        returns: getValue(results[7]),
        exceptions: getValue(results[8]),
        notifications: getValue(results[9]),
      });
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Failed to load overview data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
    const interval = setInterval(loadAllData, 4000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-slate-400 text-sm">Initializing Logistics Control Tower Data...</p>
        </div>
      </div>
    );
  }

  const activeShipments = data.shipments.filter(s => s.status !== 'Delivered');
  const delayedShipments = data.shipments.filter(s => s.status === 'Delayed');
  const lowStockInventory = data.inventory.filter(i => i.quantity <= i.reorder_point);

  return (
    <div className="space-y-6">
      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Shipments</p>
            <h3 className="text-3xl font-extrabold text-white mt-1">{data.shipments.length}</h3>
            <p className="text-xs text-cyan-400 mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              {activeShipments.length} Active in transit
            </p>
          </div>
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Delayed Shipments</p>
            <h3 className="text-3xl font-extrabold text-rose-400 mt-1">{delayedShipments.length}</h3>
            <p className="text-xs text-rose-400/80 mt-1">High delay risk flagged</p>
          </div>
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Fleet Vehicles</p>
            <h3 className="text-3xl font-extrabold text-emerald-400 mt-1">{data.vehicles.length}</h3>
            <p className="text-xs text-emerald-400/80 mt-1">{data.drivers.length} Drivers assigned</p>
          </div>
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
            <Truck className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Inventory SKUs</p>
            <h3 className="text-3xl font-extrabold text-amber-400 mt-1">{data.inventory.length}</h3>
            <p className="text-xs text-amber-400/80 mt-1">{lowStockInventory.length} Reorder alerts</p>
          </div>
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
            <Warehouse className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Live Shipments Table */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-5 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Package className="w-5 h-5 text-cyan-400" />
                Live Ingestion & Simulation Monitor
              </h2>
              <p className="text-xs text-slate-400">Real-time status & location pings populated from SQLite</p>
            </div>
            <span className="text-xs text-slate-500 font-mono">Last refreshed: {lastUpdated}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 bg-slate-900/60 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Shipment ID</th>
                  <th className="p-3">Route</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Current Coords</th>
                  <th className="p-3">Carrier ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {data.shipments.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono font-semibold text-cyan-300">{s.id}</td>
                    <td className="p-3 text-slate-300">
                      {s.origin} → {s.destination}
                    </td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded-full font-medium text-[11px] inline-flex items-center gap-1 ${
                        s.status === 'In Transit' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                        s.status === 'Delayed' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                        s.status === 'Out for Delivery' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                        s.status === 'Delivered' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                        'bg-slate-700 text-slate-300'
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-slate-400">
                      {s.current_lat.toFixed(3)}, {s.current_lng.toFixed(3)}
                    </td>
                    <td className="p-3 text-slate-400 font-mono">{s.carrier_id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* System Entities Summary */}
        <div className="space-y-6">
          {/* Carriers Summary */}
          <div className="glass-panel rounded-2xl p-5 border border-slate-800">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center justify-between">
              <span>Carrier Partners ({data.carriers.length})</span>
              <Shield className="w-4 h-4 text-emerald-400" />
            </h3>
            <div className="space-y-2.5">
              {data.carriers.map((c) => (
                <div key={c.id} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-200">{c.name}</h4>
                    <p className="text-[11px] text-slate-400">Avg Cost: ${c.avg_cost} | Damage: {(c.damage_rate * 100).toFixed(1)}%</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md border border-emerald-500/20">
                    {(c.on_time_rate * 100).toFixed(0)}% On-Time
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Exceptions & Alerts */}
          <div className="glass-panel rounded-2xl p-5 border border-slate-800">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center justify-between">
              <span>Active Exceptions ({data.exceptions.length})</span>
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            </h3>
            <div className="space-y-2.5">
              {data.exceptions.map((ex) => (
                <div key={ex.id} className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/20">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-rose-300">{ex.type}</span>
                    <span className="text-[10px] font-mono text-slate-400">{ex.shipment_id || 'Alert'}</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{ex.resolution}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
