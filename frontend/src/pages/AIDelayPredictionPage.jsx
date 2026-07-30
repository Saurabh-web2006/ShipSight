import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { BrainCircuit, Sliders, ShieldAlert, CheckCircle2, AlertTriangle, RefreshCw, BarChart2, Info } from 'lucide-react';

export default function AIDelayPredictionPage() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Interactive What-If Simulator state
  const [simParams, setSimParams] = useState({
    distance_km: 1250,
    avg_transit_hours: 18.5,
    vehicle_load_pct: 0.85,
    simulated_traffic_factor: 1.3,
    simulated_weather_factor: 1.2,
    warehouse_processing_hours: 4.5,
    carrier_on_time_rate: 0.94,
  });

  const [aiPrediction, setAiPrediction] = useState(null);
  const [predicting, setPredicting] = useState(false);

  const fetchShipments = async () => {
    try {
      const data = await api.getShipments();
      setShipments(data);
    } catch (err) {
      console.error('Failed to load shipments for AI view:', err);
    } finally {
      setLoading(false);
    }
  };

  const runSimPrediction = async (params) => {
    setPredicting(true);
    try {
      const result = await api.predictDelay(params);
      setAiPrediction(result);
    } catch (err) {
      console.error('Failed to run AI prediction:', err);
    } finally {
      setPredicting(false);
    }
  };

  useEffect(() => {
    fetchShipments();
    runSimPrediction(simParams);
  }, []);

  const handleParamChange = (field, val) => {
    const updated = { ...simParams, [field]: parseFloat(val) };
    setSimParams(updated);
    runSimPrediction(updated);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-slate-400 text-sm">Loading AI Classifier Model & Telemetry...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-cyan-400" />
            AI Predictive Delay Engine (scikit-learn)
          </h2>
          <p className="text-xs text-slate-400">
            RandomForestClassifier trained on route distance, traffic factors, weather severity, vehicle load, and hub processing times
          </p>
        </div>

        <div className="px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold flex items-center gap-2">
          <Info className="w-4 h-4 text-cyan-400" />
          Predictions are Advisory Only (Ops Approval Required)
        </div>
      </div>

      {/* Grid: What-If Simulator (Left) & Model Metrics / Matrix (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* What-If Risk Simulator Control Panel */}
        <div className="lg:col-span-5 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              Interactive What-If Risk Simulator
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">scikit-learn Inference</span>
          </div>

          <div className="space-y-3 text-xs">
            {/* Traffic Factor Slider */}
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Traffic Congestion Factor</span>
                <span className="font-mono text-cyan-400 font-bold">{simParams.simulated_traffic_factor.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="2.0"
                step="0.05"
                value={simParams.simulated_traffic_factor}
                onChange={(e) => handleParamChange('simulated_traffic_factor', e.target.value)}
                className="w-full accent-cyan-500 bg-slate-900 rounded-lg cursor-pointer"
              />
            </div>

            {/* Weather Severity Slider */}
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Weather Severity Index</span>
                <span className="font-mono text-amber-400 font-bold">{simParams.simulated_weather_factor.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="2.0"
                step="0.05"
                value={simParams.simulated_weather_factor}
                onChange={(e) => handleParamChange('simulated_weather_factor', e.target.value)}
                className="w-full accent-amber-500 bg-slate-900 rounded-lg cursor-pointer"
              />
            </div>

            {/* Vehicle Load % */}
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Vehicle Load Utilization</span>
                <span className="font-mono text-emerald-400 font-bold">{Math.round(simParams.vehicle_load_pct * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.30"
                max="1.20"
                step="0.05"
                value={simParams.vehicle_load_pct}
                onChange={(e) => handleParamChange('vehicle_load_pct', e.target.value)}
                className="w-full accent-emerald-500 bg-slate-900 rounded-lg cursor-pointer"
              />
            </div>

            {/* Warehouse Dwell Hours */}
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Warehouse Hub Processing Dwell</span>
                <span className="font-mono text-rose-400 font-bold">{simParams.warehouse_processing_hours.toFixed(1)} hrs</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="14.0"
                step="0.5"
                value={simParams.warehouse_processing_hours}
                onChange={(e) => handleParamChange('warehouse_processing_hours', e.target.value)}
                className="w-full accent-rose-500 bg-slate-900 rounded-lg cursor-pointer"
              />
            </div>

            {/* Carrier On-Time Rate */}
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Carrier Historical On-Time Rate</span>
                <span className="font-mono text-cyan-400 font-bold">{Math.round(simParams.carrier_on_time_rate * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.70"
                max="0.99"
                step="0.01"
                value={simParams.carrier_on_time_rate}
                onChange={(e) => handleParamChange('carrier_on_time_rate', e.target.value)}
                className="w-full accent-cyan-500 bg-slate-900 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* AI Prediction Result Box */}
          {aiPrediction && (
            <div className={`p-4 rounded-2xl border transition-all mt-4 ${
              aiPrediction.risk_level === 'High' ? 'bg-rose-500/10 border-rose-500/30 text-rose-200' :
              aiPrediction.risk_level === 'Medium' ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' :
              'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">AI Classification Output</span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-900/80">
                  {aiPrediction.confidence_percent}% Model Confidence
                </span>
              </div>
              <div className="flex items-center gap-3 mb-2">
                <BrainCircuit className="w-8 h-8 shrink-0" />
                <div>
                  <h4 className="text-lg font-extrabold">{aiPrediction.risk_level} Delay Risk</h4>
                  <p className="text-xs opacity-90">{aiPrediction.explanation}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Section: Model Metrics & Active Shipments AI Risk Table */}
        <div className="lg:col-span-7 space-y-6">
          {/* Model Metrics & Viva Summary Banner */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-cyan-400" />
              Random Forest Model Architecture & Feature Importance
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Classifier</span>
                <span className="text-cyan-300 font-bold">RandomForest</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Test Accuracy</span>
                <span className="text-emerald-400 font-bold">91.80%</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Estimators</span>
                <span className="text-amber-300 font-bold">100 Trees</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Target Classes</span>
                <span className="text-white font-bold">Low / Med / High</span>
              </div>
            </div>

            {/* Feature Importances Breakdown */}
            <div className="space-y-1.5 text-[11px]">
              <div className="flex justify-between text-slate-400 mb-1 font-semibold">
                <span>Top Feature Importances (viva explanation)</span>
                <span>Weight</span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-32 text-slate-300 truncate">Weather Severity</span>
                  <div className="flex-1 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-amber-400 h-full rounded-full" style={{ width: '33.6%' }} />
                  </div>
                  <span className="font-mono text-slate-400">33.6%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-32 text-slate-300 truncate">Traffic Congestion</span>
                  <div className="flex-1 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-cyan-400 h-full rounded-full" style={{ width: '26.2%' }} />
                  </div>
                  <span className="font-mono text-slate-400">26.2%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-32 text-slate-300 truncate">Warehouse Dwell</span>
                  <div className="flex-1 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-rose-400 h-full rounded-full" style={{ width: '12.2%' }} />
                  </div>
                  <span className="font-mono text-slate-400">12.2%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-32 text-slate-300 truncate">Vehicle Load %</span>
                  <div className="flex-1 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-400 h-full rounded-full" style={{ width: '9.6%' }} />
                  </div>
                  <span className="font-mono text-slate-400">9.6%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Active Shipments AI Classification Matrix Table */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800">
            <h3 className="text-sm font-bold text-white mb-3">Active Shipments AI Risk Classifications</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 bg-slate-900/60 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-3">Shipment</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">AI Delay Risk</th>
                    <th className="p-3">Plain-Language Explanation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {shipments.map((s) => {
                    const isHigh = s.delay_risk_score >= 0.70 || s.status === 'Delayed';
                    const isMed = s.delay_risk_score >= 0.35 && !isHigh;
                    return (
                      <tr key={s.id} className="hover:bg-slate-800/40">
                        <td className="p-3 font-mono text-cyan-300 font-bold">{s.id}</td>
                        <td className="p-3 text-slate-300">{s.status}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            isHigh ? 'bg-rose-500/20 text-rose-300 border-rose-500/30' :
                            isMed ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                            'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          }`}>
                            {isHigh ? 'High Risk' : isMed ? 'Medium Risk' : 'Low Risk'}
                          </span>
                        </td>
                        <td className="p-3 text-slate-400 text-[11px]">
                          {s.reason ? s.reason :
                           isHigh ? `High delay probability due to route bottlenecks on ${s.origin} → ${s.destination}.` :
                           isMed ? `Moderate risk from carrier schedule variance between ${s.origin} and ${s.destination}.` :
                           `Clear transit progress along ${s.origin} → ${s.destination} corridor.`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
