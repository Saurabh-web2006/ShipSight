import React from 'react';
import { ShieldCheck, Play, Pause, FastForward, Activity } from 'lucide-react';

export default function Header({ simulatorRunning, onToggleSimulator, onStepSimulator, isConnected }) {
  return (
    <header className="glass-panel sticky top-0 z-50 px-6 py-4 mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-400">
          <ShieldCheck className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-wide text-white flex items-center gap-2">
            Smart Logistics Control Tower
            <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-medium">
              v1.0 Phase 1
            </span>
          </h1>
          <p className="text-xs text-slate-400">Autonomous Real-Time Supply Chain & Logistics Command Center</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Connection status indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs">
          <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-rose-500 animate-ping'}`} />
          <span className="text-slate-300 font-medium">{isConnected ? 'Backend Connected' : 'Connecting...'}</span>
        </div>

        {/* Simulator controls */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1 rounded-xl">
          <button
            onClick={onToggleSimulator}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              simulatorRunning
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
            }`}
          >
            {simulatorRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {simulatorRunning ? 'Pause Simulator' : 'Start Simulator'}
          </button>

          <button
            onClick={onStepSimulator}
            title="Advance live feed by 1 step"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/30 transition-all"
          >
            <FastForward className="w-3.5 h-3.5" />
            Step Feed
          </button>
        </div>
      </div>
    </header>
  );
}
