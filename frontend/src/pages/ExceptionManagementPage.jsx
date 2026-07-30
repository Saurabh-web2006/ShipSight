import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ShieldAlert, AlertTriangle, CheckCircle2, Wrench, RefreshCw, Sparkles, Truck, UserX, Box, Check } from 'lucide-react';

export default function ExceptionManagementPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterSeverity, setFilterSeverity] = useState('All');
  const [resolvingId, setResolvingId] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);

  const fetchExceptions = async () => {
    try {
      const result = await api.getDetectedExceptions();
      setData(result);
    } catch (err) {
      console.error('Failed to load detected exceptions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExceptions();
  }, []);

  const handleExecuteResolution = async (alert) => {
    setResolvingId(alert.id);
    setActionFeedback(null);
    try {
      await api.resolveException(alert.id, alert.suggested_action);
      setActionFeedback({
        type: 'success',
        message: `EXECUTED: Corrective action for '${alert.type}' on ${alert.entity_id} applied successfully! Status marked as Resolved.`,
      });
      await fetchExceptions();
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: 'Failed to resolve exception: ' + err.message,
      });
    } finally {
      setResolvingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-slate-400 text-sm">Scanning System Telemetry for Anomalies & Breakdowns...</p>
        </div>
      </div>
    );
  }

  const { summary, alerts } = data;

  let filteredAlerts = alerts;
  if (filterSeverity === 'Critical') {
    filteredAlerts = filteredAlerts.filter((a) => a.severity === 'Critical' && a.status !== 'Resolved');
  } else if (filterSeverity === 'Warning') {
    filteredAlerts = filteredAlerts.filter((a) => a.severity === 'Warning' && a.status !== 'Resolved');
  } else if (filterSeverity === 'Resolved') {
    filteredAlerts = filteredAlerts.filter((a) => a.status === 'Resolved');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-rose-400" />
            Exception & Disruption Alert Command
          </h2>
          <p className="text-xs text-slate-400">
            Real-time anomaly detection scanning breakdowns, severe delays, stockouts, and compliance violations with AI corrective suggestions
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-rose-400 animate-ping" /> {summary.critical_threats} Critical Threats
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {summary.resolved} Resolved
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

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Total System Alerts</p>
            <h3 className="text-2xl font-extrabold text-white mt-1">{summary.total_alerts}</h3>
            <p className="text-[11px] text-cyan-400 mt-0.5">Scanned across all modules</p>
          </div>
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Critical Disruptions</p>
            <h3 className="text-2xl font-extrabold text-rose-400 mt-1">{summary.critical_threats}</h3>
            <p className="text-[11px] text-rose-400/80 mt-0.5">Immediate intervention needed</p>
          </div>
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400">
            <AlertTriangle className="w-6 h-6 animate-pulse" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Active Warnings</p>
            <h3 className="text-2xl font-extrabold text-amber-400 mt-1">{summary.warnings}</h3>
            <p className="text-[11px] text-amber-400/80 mt-0.5">Threshold alerts</p>
          </div>
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
            <Wrench className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Resolved Incidents</p>
            <h3 className="text-2xl font-extrabold text-emerald-400 mt-1">{summary.resolved}</h3>
            <p className="text-[11px] text-emerald-400/80 mt-0.5">Closed & logged</p>
          </div>
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter Tabs Bar */}
      <div className="glass-panel p-3 rounded-2xl border border-slate-800 flex items-center justify-between">
        <span className="text-xs font-bold text-slate-300">Filter Anomaly Severity:</span>
        <div className="flex gap-1.5 text-xs">
          {['All', 'Critical', 'Warning', 'Resolved'].map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                filterSeverity === sev ? 'bg-cyan-500 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Disruption Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredAlerts.map((alert) => {
          const isResolving = resolvingId === alert.id;
          const isResolved = alert.status === 'Resolved';
          const isCritical = alert.severity === 'Critical';

          return (
            <div
              key={alert.id}
              className={`glass-panel p-5 rounded-2xl border flex flex-col justify-between transition-all ${
                isResolved
                  ? 'border-emerald-500/30 bg-emerald-500/5 opacity-80'
                  : isCritical
                  ? 'border-rose-500/50 bg-rose-500/10 shadow-[0_0_20px_rgba(244,63,94,0.15)]'
                  : 'border-amber-500/30 bg-amber-500/5'
              }`}
            >
              <div>
                {/* Header Badge */}
                <div className="flex items-center justify-between mb-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${
                    isResolved ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                    isCritical ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse' :
                    'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  }`}>
                    {isCritical && <AlertTriangle className="w-3 h-3 text-rose-400" />}
                    {alert.severity} • {alert.category}
                  </span>
                  <span className="font-mono text-xs text-slate-400">{alert.id}</span>
                </div>

                <h3 className="text-base font-bold text-white mb-1">{alert.type}</h3>
                <p className="text-xs font-mono text-cyan-300 mb-3">Target Entity: {alert.entity_id}</p>

                {/* AI Suggested Corrective Action Box */}
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 space-y-1 mb-4">
                  <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-[11px]">
                    <Sparkles className="w-3.5 h-3.5" /> AI Suggested Corrective Action
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-200">{alert.suggested_action}</p>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-2 border-t border-slate-800/80">
                {isResolved ? (
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 py-2 justify-center">
                    <CheckCircle2 className="w-4 h-4" /> Corrective Action Resolved & Logged
                  </div>
                ) : (
                  <button
                    onClick={() => handleExecuteResolution(alert)}
                    disabled={isResolving}
                    className="w-full py-2.5 px-4 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs transition-all shadow-[0_0_12px_rgba(244,63,94,0.4)] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isResolving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wrench className="w-4 h-4" />}
                    {isResolving ? 'Applying Solution...' : 'Execute Corrective Action'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
