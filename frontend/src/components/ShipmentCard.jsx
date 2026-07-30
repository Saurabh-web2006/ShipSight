import React from 'react';
import { Package, MapPin, AlertCircle, ArrowRight, BrainCircuit, ShieldAlert } from 'lucide-react';

export default function ShipmentCard({ shipment, isSelected, onSelect }) {
  const {
    id,
    origin,
    destination,
    status,
    eta,
    actual_delivery,
    delay_risk_score,
    carrier,
    carrier_id,
    origin_lat,
    origin_lng,
    dest_lat,
    dest_lng,
    current_lat,
    current_lng,
  } = shipment;

  // Calculate transit progress %
  const totalDist = Math.hypot(dest_lat - origin_lat, dest_lng - origin_lng) || 1;
  const currentDist = Math.hypot(current_lat - origin_lat, current_lng - origin_lng);
  let progressPercent = Math.min(100, Math.max(0, Math.round((currentDist / totalDist) * 100)));
  if (status === 'Delivered') progressPercent = 100;
  if (status === 'At Hub') progressPercent = 0;

  // Format dates
  const etaFormatted = new Date(eta).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const actualFormatted = actual_delivery
    ? new Date(actual_delivery).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    : null;

  // Compute AI Risk Category
  const getAIRiskBadge = () => {
    const carrierName = carrier ? carrier.name : carrier_id;
    if (delay_risk_score >= 0.70 || status === 'Delayed') {
      return {
        label: 'High AI Risk',
        bg: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        reason: shipment.reason || `Advisory: Severe traffic bottlenecks & adverse weather along ${origin} → ${destination}.`,
      };
    } else if (delay_risk_score >= 0.35) {
      return {
        label: 'Medium AI Risk',
        bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        reason: shipment.reason || `Advisory: Moderate route congestion & carrier schedule variance for ${carrierName}.`,
      };
    } else {
      return {
        label: 'Low AI Risk',
        bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        reason: shipment.reason || `Advisory: Normal transit speed and clear weather between ${origin} and ${destination}.`,
      };
    }
  };

  const aiRisk = getAIRiskBadge();

  // Status Badge styles
  const getStatusBadge = () => {
    switch (status) {
      case 'In Transit':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
      case 'Out for Delivery':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'Delayed':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      case 'Delivered':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div
      onClick={() => onSelect(shipment)}
      className={`glass-card p-4 rounded-2xl border transition-all cursor-pointer ${
        isSelected
          ? 'border-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.25)] bg-slate-900/90'
          : 'border-slate-800 hover:border-slate-700 hover:bg-slate-900/70'
      }`}
    >
      {/* Top row: ID & Status Badge */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400">
            <Package className="w-4 h-4" />
          </div>
          <span className="font-mono font-bold text-sm text-white">{id}</span>
        </div>
        <div className="flex items-center gap-2">
          {/* AI Risk Badge */}
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${aiRisk.bg}`}>
            <BrainCircuit className="w-3 h-3" />
            {aiRisk.label}
          </span>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadge()}`}>
            {status}
          </span>
        </div>
      </div>

      {/* Origin -> Destination Route */}
      <div className="flex items-center gap-2 text-xs font-medium text-slate-300 mb-2.5 bg-slate-950/40 p-2 rounded-xl border border-slate-800/80">
        <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
        <span className="truncate">{origin}</span>
        <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
        <span className="truncate">{destination}</span>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1 mb-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-400">Transit Progress</span>
          <span className="font-mono text-cyan-400 font-bold">{progressPercent}%</span>
        </div>
        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              status === 'Delayed' ? 'bg-rose-500' : status === 'Delivered' ? 'bg-emerald-500' : 'bg-cyan-500'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Carrier & ETA Info */}
      <div className="grid grid-cols-2 gap-2 text-[11px] border-t border-slate-800/80 pt-2 mb-2">
        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-semibold">Carrier Assigned</span>
          <span className="text-slate-200 font-medium truncate block">
            {carrier ? carrier.name : carrier_id}
          </span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-semibold">
            {status === 'Delivered' ? 'Actual Delivery' : 'Predicted ETA'}
          </span>
          <span className={`font-medium block ${status === 'Delayed' ? 'text-rose-400 font-bold' : 'text-slate-200'}`}>
            {status === 'Delivered' && actualFormatted ? actualFormatted : etaFormatted}
          </span>
        </div>
      </div>

      {/* Plain-Language AI Reason Box */}
      <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 text-[10px] text-slate-400 flex items-start gap-1.5">
        <ShieldAlert className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
        <span>{aiRisk.reason}</span>
      </div>
    </div>
  );
}
