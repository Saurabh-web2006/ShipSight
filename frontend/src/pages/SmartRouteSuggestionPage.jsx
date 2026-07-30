import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Navigation, Check, X, ShieldAlert, Sparkles, RefreshCw, Zap } from 'lucide-react';

export default function SmartRouteSuggestionPage() {
  const [shipments, setShipments] = useState([]);
  const [selectedShipmentId, setSelectedShipmentId] = useState('');
  const [suggestionsData, setSuggestionsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchingSuggestions, setFetchingSuggestions] = useState(false);
  const [processingRouteId, setProcessingRouteId] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);

  const fetchShipments = async () => {
    try {
      const data = await api.getShipments();
      setShipments(data);
      if (data.length > 0 && !selectedShipmentId) {
        const target = data.find((s) => s.status === 'Delayed') || data[0];
        setSelectedShipmentId(target.id);
      }
    } catch (err) {
      console.error('Failed to load shipments:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadRouteSuggestions = async (shipmentId, preserveFeedback = false) => {
    if (!shipmentId) return;
    setFetchingSuggestions(true);
    if (!preserveFeedback) {
      setActionFeedback(null);
    }
    try {
      const res = await api.getRouteSuggestions(shipmentId);
      setSuggestionsData(res);
    } catch (err) {
      console.error('Failed to load route suggestions:', err);
    } finally {
      setFetchingSuggestions(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  useEffect(() => {
    if (selectedShipmentId) {
      loadRouteSuggestions(selectedShipmentId, false);
    }
  }, [selectedShipmentId]);

  const handleAcceptRoute = async (e, candidate) => {
    e.stopPropagation();
    setProcessingRouteId(candidate.route_id);
    setActionFeedback(null);
    try {
      const res = await api.acceptRouteSuggestion(selectedShipmentId, {
        route_id: candidate.route_id,
        est_transit_hours: candidate.est_transit_hours,
      });
      setActionFeedback({
        type: 'success',
        message: `APPROVED & DISPATCHED: Route '${candidate.name}' accepted for shipment ${selectedShipmentId}! New ETA: ${new Date(res.new_eta).toLocaleString()}`,
      });
      // Refresh shipments list and route suggestions while preserving feedback
      await fetchShipments();
      await loadRouteSuggestions(selectedShipmentId, true);
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: 'Failed to accept route: ' + err.message,
      });
    } finally {
      setProcessingRouteId(null);
    }
  };

  const handleRejectRoute = async (e) => {
    e.stopPropagation();
    setActionFeedback(null);
    try {
      await api.rejectRouteSuggestion(selectedShipmentId);
      setActionFeedback({
        type: 'info',
        message: `REJECTED: Route suggestion declined for shipment ${selectedShipmentId}. Standard routing retained.`,
      });
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: 'Failed to reject route: ' + err.message,
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-slate-400 text-sm">Initializing Smart Route Suggester Engine...</p>
        </div>
      </div>
    );
  }

  const activeShipmentObj = shipments.find((s) => s.id === selectedShipmentId);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Navigation className="w-6 h-6 text-cyan-400" />
            Smart Route Suggestion & Optimization Engine
          </h2>
          <p className="text-xs text-slate-400">
            Rule-based detour optimizer evaluating distance, live traffic factors, and target delivery windows
          </p>
        </div>

        <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          Human-in-the-Loop Oversight (Never Auto-Dispatched)
        </div>
      </div>

      {/* Action Feedback Banner */}
      {actionFeedback && (
        <div className={`p-4 rounded-2xl border text-xs flex items-center justify-between transition-all shadow-lg animate-pulse ${
          actionFeedback.type === 'success' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-100 shadow-[0_0_15px_rgba(16,185,129,0.3)]' :
          actionFeedback.type === 'info' ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-100' :
          'bg-rose-500/20 border-rose-500/50 text-rose-100'
        }`}>
          <div className="flex items-center gap-2">
            {actionFeedback.type === 'success' ? <Check className="w-5 h-5 text-emerald-400 shrink-0" /> : <ShieldAlert className="w-5 h-5 shrink-0" />}
            <span className="font-bold">{actionFeedback.message}</span>
          </div>
          <button onClick={() => setActionFeedback(null)} className="text-slate-400 hover:text-white p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Shipment Selector Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Select Active Shipment:</span>
          <select
            value={selectedShipmentId}
            onChange={(e) => setSelectedShipmentId(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-xs font-mono font-bold text-cyan-300 focus:outline-none focus:border-cyan-500"
          >
            {shipments.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id} ({s.origin} → {s.destination}) [{s.status}]
              </option>
            ))}
          </select>
        </div>

        {activeShipmentObj && (
          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-400">Current Status:</span>
            <span className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
              activeShipmentObj.status === 'Delayed' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
              activeShipmentObj.status === 'In Transit' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
              'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            }`}>
              {activeShipmentObj.status}
            </span>
          </div>
        )}
      </div>

      {/* Candidate Route Comparison Cards */}
      {fetchingSuggestions && !suggestionsData ? (
        <div className="flex items-center justify-center p-12 glass-panel rounded-2xl border border-slate-800">
          <RefreshCw className="w-6 h-6 text-cyan-400 animate-spin mr-2" />
          <span className="text-xs text-slate-400">Calculating detour bypass options...</span>
        </div>
      ) : suggestionsData && suggestionsData.suggested_routes ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {suggestionsData.suggested_routes.map((candidate) => {
            const isProcessing = processingRouteId === candidate.route_id;
            return (
              <div
                key={candidate.route_id}
                className={`glass-panel p-5 rounded-2xl border flex flex-col justify-between transition-all ${
                  candidate.is_recommended
                    ? 'border-cyan-500 bg-slate-900/90 shadow-[0_0_25px_rgba(6,182,212,0.2)]'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  {/* Recommendation Badge */}
                  <div className="flex items-center justify-between mb-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${
                      candidate.is_recommended
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}>
                      {candidate.is_recommended && <Sparkles className="w-3 h-3 text-cyan-400" />}
                      {candidate.type}
                    </span>
                    <span className="text-xs font-mono font-bold text-cyan-400">
                      {candidate.recommendation_score}% Score
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white mb-2">{candidate.name}</h3>
                  <p className="text-xs text-slate-400 mb-4">{candidate.description}</p>

                  {/* Key Metrics */}
                  <div className="space-y-2 text-xs border-t border-slate-800 pt-3 mb-4">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Distance</span>
                      <span className="font-mono text-slate-200 font-bold">{candidate.distance_km} km</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Est. Transit Time</span>
                      <span className="font-mono text-slate-200 font-bold">{candidate.est_transit_hours} hours</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Traffic Congestion Factor</span>
                      <span className="font-mono text-amber-400 font-bold">{candidate.traffic_factor}x</span>
                    </div>
                    {candidate.time_saved_hours > 0 && (
                      <div className="flex justify-between text-emerald-400 font-bold pt-1 border-t border-slate-800/60">
                        <span>Time Savings</span>
                        <span className="font-mono flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5" /> -{candidate.time_saved_hours} hrs
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={(e) => handleAcceptRoute(e, candidate)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      candidate.is_recommended
                        ? 'bg-cyan-500 hover:bg-cyan-400 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)] active:scale-98'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 active:scale-98'
                    }`}
                  >
                    {isProcessing ? (
                      <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    {isProcessing ? 'Dispatching...' : 'Accept & Dispatch Route'}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleRejectRoute(e)}
                    className="w-full py-1.5 px-4 rounded-xl text-[11px] font-semibold text-slate-400 hover:text-rose-400 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject Suggestion
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
