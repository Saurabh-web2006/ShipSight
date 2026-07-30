import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import ShipmentMap from '../components/ShipmentMap';
import ShipmentCard from '../components/ShipmentCard';
import { Search, Filter, RefreshCw, Package, MapPin, AlertTriangle, Truck, CheckCircle2 } from 'lucide-react';

export default function ShipmentTrackingPage() {
  const [shipments, setShipments] = useState([]);
  const [carriers, setCarriers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [lastRefreshed, setLastRefreshed] = useState(null);

  const fetchShipmentsData = async () => {
    try {
      const [shipmentsData, carriersData] = await Promise.all([
        api.getShipments(),
        api.getCarriers(),
      ]);

      setShipments(shipmentsData);
      setCarriers(carriersData);
      setLastRefreshed(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Error loading shipments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipmentsData();
    const interval = setInterval(fetchShipmentsData, 3000);
    return () => clearInterval(interval);
  }, []);

  // Filter shipments based on active tab and search query
  const filteredShipments = shipments.filter((s) => {
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      s.id.toLowerCase().includes(searchLower) ||
      s.origin.toLowerCase().includes(searchLower) ||
      s.destination.toLowerCase().includes(searchLower) ||
      s.carrier_id.toLowerCase().includes(searchLower);
    return matchesStatus && matchesSearch;
  });

  const activeCount = shipments.filter((s) => s.status === 'In Transit' || s.status === 'Out for Delivery').length;
  const delayedCount = shipments.filter((s) => s.status === 'Delayed').length;
  const deliveredCount = shipments.filter((s) => s.status === 'Delivered').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-slate-400 text-sm">Loading Live Telemetry Map & Shipments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <MapPin className="w-6 h-6 text-cyan-400" />
            Live Shipment Tracking Command
          </h2>
          <p className="text-xs text-slate-400">
            Real-time GPS telemetry, Leaflet route visualization, and ETA tracking across all carrier routes
          </p>
        </div>

        {/* Quick telemetry counter badges */}
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 flex items-center gap-1.5">
            <Truck className="w-4 h-4" /> {activeCount} Active
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" /> {delayedCount} Delayed
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> {deliveredCount} Delivered
          </span>
        </div>
      </div>

      {/* Main Grid: Leaflet Map (Left) & Shipment List (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Leaflet Live Map Column */}
        <div className="lg:col-span-7 flex flex-col h-[520px]">
          <ShipmentMap
            shipments={filteredShipments}
            selectedShipment={selectedShipment}
            onSelectShipment={(s) => setSelectedShipment(s)}
          />
        </div>

        {/* Status List & Search Sidebar Column */}
        <div className="lg:col-span-5 space-y-4 flex flex-col h-[520px]">
          {/* Search & Filter Bar */}
          <div className="glass-panel p-3 rounded-2xl border border-slate-800 space-y-3 shrink-0">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search shipment ID, city, carrier..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            {/* Status Filter Tabs */}
            <div className="flex flex-wrap gap-1.5 text-xs">
              {['All', 'In Transit', 'Out for Delivery', 'Delayed', 'At Hub', 'Delivered'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                    statusFilter === status
                      ? 'bg-cyan-500 text-white shadow-[0_0_12px_rgba(6,182,212,0.4)]'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Scrollable List */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {filteredShipments.length === 0 ? (
              <div className="p-8 text-center glass-panel rounded-2xl border border-slate-800 text-slate-400 text-xs">
                No shipments found matching current filters.
              </div>
            ) : (
              filteredShipments.map((shipment) => (
                <ShipmentCard
                  key={shipment.id}
                  shipment={shipment}
                  isSelected={selectedShipment && selectedShipment.id === shipment.id}
                  onSelect={(s) => setSelectedShipment(s)}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
