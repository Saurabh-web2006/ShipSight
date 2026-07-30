import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Truck, UserCheck, Wrench, ShieldAlert, CheckCircle2, RefreshCw, Layers, Clock, RotateCcw, AlertTriangle } from 'lucide-react';

export default function FleetDriverManagementPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [togglingVehicleId, setTogglingVehicleId] = useState(null);
  const [resettingDriverId, setResettingDriverId] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);

  const fetchFleetData = async () => {
    try {
      const result = await api.getFleetAnalytics();
      setData(result);
    } catch (err) {
      console.error('Failed to load fleet analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFleetData();
  }, []);

  const handleToggleMaintenance = async (vehicle) => {
    setTogglingVehicleId(vehicle.id);
    setActionFeedback(null);
    try {
      const res = await api.toggleVehicleMaintenance(vehicle.id);
      setActionFeedback({
        type: 'success',
        message: `UPDATED: Vehicle ${vehicle.id} status changed to '${res.new_status}'.`,
      });
      await fetchFleetData();
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: 'Failed to update vehicle: ' + err.message,
      });
    } finally {
      setTogglingVehicleId(null);
    }
  };

  const handleResetHours = async (driver) => {
    setResettingDriverId(driver.id);
    setActionFeedback(null);
    try {
      const res = await api.resetDriverHours(driver.id);
      setActionFeedback({
        type: 'success',
        message: `REST LOGGED: Driver ${driver.name} shift hours reset to 0.0h. Compliance restored to Compliant.`,
      });
      await fetchFleetData();
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: 'Failed to reset driver hours: ' + err.message,
      });
    } finally {
      setResettingDriverId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-slate-400 text-sm">Loading Fleet Assets & Driver HOS Telemetry...</p>
        </div>
      </div>
    );
  }

  const { summary, load_balance_suggestions, vehicles, drivers } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Truck className="w-6 h-6 text-cyan-400" />
            Fleet Assets & Driver Compliance Control Tower
          </h2>
          <p className="text-xs text-slate-400">
            Real-time vehicle maintenance status, driver shift hours-of-service compliance, and fleet load balancing
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-emerald-400" /> {summary.compliant_drivers}/{summary.total_drivers} Drivers Compliant
          </span>
        </div>
      </div>

      {/* Action Feedback Banner */}
      {actionFeedback && (
        <div className={`p-4 rounded-2xl border text-xs flex items-center justify-between transition-all ${
          actionFeedback.type === 'success' ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-100 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-rose-500/20 border-rose-500/40 text-rose-100'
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

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Active Fleet Vehicles</p>
            <h3 className="text-2xl font-extrabold text-white mt-1">{summary.active_vehicles} / {summary.total_vehicles}</h3>
            <p className="text-[11px] text-cyan-400 mt-0.5">Deployment ready</p>
          </div>
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
            <Truck className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">In Maintenance</p>
            <h3 className="text-2xl font-extrabold text-amber-400 mt-1">{summary.maintenance_vehicles}</h3>
            <p className="text-[11px] text-amber-400/80 mt-0.5">Shop servicing</p>
          </div>
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
            <Wrench className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Compliant Drivers</p>
            <h3 className="text-2xl font-extrabold text-emerald-400 mt-1">{summary.compliant_drivers}</h3>
            <p className="text-[11px] text-emerald-400/80 mt-0.5">Within legal HOS limits</p>
          </div>
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">HOS Warnings / Violations</p>
            <h3 className="text-2xl font-extrabold text-rose-400 mt-1">{summary.warning_drivers + summary.violation_drivers}</h3>
            <p className="text-[11px] text-rose-400/80 mt-0.5">Excess shift hours</p>
          </div>
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Fleet Load Balancing Panel */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <Layers className="w-4 h-4 text-cyan-400" />
          Automated Fleet Load Balancing View
        </h3>

        {load_balance_suggestions.length === 0 ? (
          <p className="text-xs text-slate-400 p-2">All active vehicles are currently assigned to compliant drivers.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {load_balance_suggestions.map((sug) => (
              <div key={sug.vehicle_id} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-cyan-300 text-xs">{sug.vehicle_id} ({sug.vehicle_type})</span>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    Location: {sug.location}
                  </span>
                </div>
                <p className="text-xs text-slate-300">{sug.reason}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Grid: Vehicles Matrix (Left) & Drivers Monitor (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Vehicles Maintenance Matrix */}
        <div className="lg:col-span-7 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">Fleet Vehicles Status & Servicing</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 bg-slate-900/60 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Vehicle ID</th>
                  <th className="p-3">Type & Capacity</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Maintenance Toggle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {vehicles.map((v) => {
                  const isToggling = togglingVehicleId === v.id;
                  const isMaint = v.status === 'Maintenance';

                  return (
                    <tr key={v.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-mono font-bold text-cyan-300">{v.id}</td>
                      <td className="p-3">
                        <div className="font-semibold text-white">{v.type}</div>
                        <span className="text-[10px] text-slate-400 font-mono">{(v.capacity / 1000).toFixed(1)}k kg capacity</span>
                      </td>
                      <td className="p-3 text-slate-300">{v.current_location}</td>
                      <td className="p-3">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          v.status === 'Active' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                          v.status === 'Maintenance' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                          'bg-slate-800 text-slate-300 border-slate-700'
                        }`}>
                          {v.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleToggleMaintenance(v)}
                          disabled={isToggling}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all inline-flex items-center gap-1 cursor-pointer ${
                            isMaint
                              ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40'
                              : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40'
                          }`}
                        >
                          {isToggling ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Wrench className="w-3.5 h-3.5" />}
                          {isMaint ? 'Set Active' : 'Schedule Maintenance'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Drivers Compliance Monitor */}
        <div className="lg:col-span-5 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">Driver HOS Shift Compliance</h3>
          <div className="space-y-3">
            {drivers.map((drv) => {
              const isResetting = resettingDriverId === drv.id;
              const isViolation = drv.compliance_status === 'Violation';
              const isWarning = drv.compliance_status === 'Warning';

              return (
                <div key={drv.id} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-white text-xs">{drv.name}</h4>
                      <span className="text-[10px] text-slate-400 font-mono">{drv.id}</span>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      isViolation ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse' :
                      isWarning ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                      'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    }`}>
                      {drv.compliance_status}
                    </span>
                  </div>

                  {/* HOS Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>Logged: {drv.hours_worked} / 60 hrs</span>
                      <span>{drv.hos_utilization_pct}% HOS</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          isViolation ? 'bg-rose-500' : isWarning ? 'bg-amber-400' : 'bg-emerald-400'
                        }`}
                        style={{ width: `${drv.hos_utilization_pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Log Rest Period Button displayed for ALL drivers with logged hours */}
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => handleResetHours(drv)}
                      disabled={isResetting || drv.hours_worked === 0}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 cursor-pointer ${
                        drv.hours_worked === 0
                          ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                          : 'bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40'
                      }`}
                    >
                      {isResetting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                      {drv.hours_worked === 0 ? 'Rest Period Active (0.0h)' : 'Log Rest Period (Reset Hours)'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
