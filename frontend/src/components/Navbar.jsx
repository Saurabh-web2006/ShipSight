import React from 'react';
import { LayoutDashboard, MapPin, BrainCircuit, Navigation, Scale, Warehouse, RotateCcw, ShieldAlert, Truck, Bell, BarChart2, ShieldCheck } from 'lucide-react';

export default function Navbar({ activeTab, onChangeTab }) {
  return (
    <nav className="flex flex-wrap items-center gap-2 mb-6 border-b border-slate-800 pb-3">
      <button
        onClick={() => onChangeTab('command-center')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
          activeTab === 'command-center'
            ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
            : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-800'
        }`}
      >
        <ShieldCheck className="w-4 h-4 text-cyan-300" />
        Command Center
      </button>

      <button
        onClick={() => onChangeTab('overview')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
          activeTab === 'overview'
            ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
            : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-800'
        }`}
      >
        <LayoutDashboard className="w-4 h-4" />
        System Overview
      </button>

      <button
        onClick={() => onChangeTab('tracking')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
          activeTab === 'tracking'
            ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
            : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-800'
        }`}
      >
        <MapPin className="w-4 h-4" />
        Live Tracking
      </button>

      <button
        onClick={() => onChangeTab('ai-delay')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
          activeTab === 'ai-delay'
            ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
            : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-800'
        }`}
      >
        <BrainCircuit className="w-4 h-4 text-cyan-300" />
        AI Delay Prediction
      </button>

      <button
        onClick={() => onChangeTab('route-suggestion')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
          activeTab === 'route-suggestion'
            ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
            : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-800'
        }`}
      >
        <Navigation className="w-4 h-4 text-cyan-300" />
        Route Suggestion
      </button>

      <button
        onClick={() => onChangeTab('carrier-comparison')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
          activeTab === 'carrier-comparison'
            ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
            : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-800'
        }`}
      >
        <Scale className="w-4 h-4 text-cyan-300" />
        Carrier Comparison
      </button>

      <button
        onClick={() => onChangeTab('inventory')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
          activeTab === 'inventory'
            ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
            : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-800'
        }`}
      >
        <Warehouse className="w-4 h-4 text-cyan-300" />
        Inventory
      </button>

      <button
        onClick={() => onChangeTab('returns')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
          activeTab === 'returns'
            ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
            : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-800'
        }`}
      >
        <RotateCcw className="w-4 h-4 text-cyan-300" />
        Returns
      </button>

      <button
        onClick={() => onChangeTab('exceptions')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
          activeTab === 'exceptions'
            ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
            : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-800'
        }`}
      >
        <ShieldAlert className="w-4 h-4 text-rose-400" />
        Exceptions
      </button>

      <button
        onClick={() => onChangeTab('fleet')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
          activeTab === 'fleet'
            ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
            : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-800'
        }`}
      >
        <Truck className="w-4 h-4 text-cyan-300" />
        Fleet & Drivers
      </button>

      <button
        onClick={() => onChangeTab('notifications')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
          activeTab === 'notifications'
            ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
            : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-800'
        }`}
      >
        <Bell className="w-4 h-4 text-cyan-300" />
        Notifications
      </button>

      <button
        onClick={() => onChangeTab('analytics')}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
          activeTab === 'analytics'
            ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
            : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-800'
        }`}
      >
        <BarChart2 className="w-4 h-4 text-cyan-300" />
        Analytics
      </button>
    </nav>
  );
}
