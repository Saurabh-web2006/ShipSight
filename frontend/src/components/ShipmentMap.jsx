import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function ShipmentMap({ shipments, selectedShipment, onSelectShipment }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({});
  const linesRef = useRef([]);

  // Helper for status marker color
  const getStatusColor = (status) => {
    switch (status) {
      case 'In Transit': return '#06b6d4'; // cyan
      case 'Out for Delivery': return '#f59e0b'; // amber
      case 'Delayed': return '#f43f5e'; // rose
      case 'Delivered': return '#10b981'; // emerald
      default: return '#94a3b8'; // slate
    }
  };

  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstanceRef.current) {
      // Initialize Leaflet map centered over US
      const map = L.map(mapRef.current, {
        center: [39.8283, -98.5795],
        zoom: 4,
        zoomControl: false,
      });

      // Add zoom control at bottom right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Add sleek dark CartoDB tile layer
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        maxZoom: 19,
        subdomains: 'abcd',
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear previous polylines
    linesRef.current.forEach((line) => map.removeLayer(line));
    linesRef.current = [];

    // Update or create markers & polylines
    shipments.forEach((s) => {
      const color = getStatusColor(s.status);
      const isSelected = selectedShipment && selectedShipment.id === s.id;

      // Custom divIcon HTML for map marker
      const customIcon = L.divIcon({
        className: 'custom-map-marker',
        html: `
          <div style="
            position: relative;
            width: ${isSelected ? '28px' : '20px'};
            height: ${isSelected ? '28px' : '20px'};
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <div style="
              position: absolute;
              width: 100%;
              height: 100%;
              border-radius: 50%;
              background-color: ${color};
              opacity: 0.35;
              animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
            "></div>
            <div style="
              width: ${isSelected ? '16px' : '12px'};
              height: ${isSelected ? '16px' : '12px'};
              border-radius: 50%;
              background-color: ${color};
              border: 2px solid #0f172a;
              box-shadow: 0 0 10px ${color};
            "></div>
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      if (markersRef.current[s.id]) {
        // Smoothly update marker position
        markersRef.current[s.id].setLatLng([s.current_lat, s.current_lng]);
        markersRef.current[s.id].setIcon(customIcon);
      } else {
        // Create marker
        const marker = L.marker([s.current_lat, s.current_lng], { icon: customIcon })
          .addTo(map)
          .on('click', () => onSelectShipment(s));

        // Create popup
        const popupContent = `
          <div style="font-family: sans-serif; font-size: 12px; color: #0f172a; padding: 4px;">
            <strong style="font-size: 13px; color: #0284c7;">${s.id}</strong><br/>
            <span>${s.origin} &rarr; ${s.destination}</span><br/>
            <span style="font-weight: bold; color: ${color};">${s.status}</span><br/>
            <span style="color: #64748b;">Carrier: ${s.carrier ? s.carrier.name : s.carrier_id}</span>
          </div>
        `;
        marker.bindPopup(popupContent);
        markersRef.current[s.id] = marker;
      }

      // Draw route trajectory line if in transit or delayed
      if (s.status !== 'Delivered' && s.status !== 'At Hub') {
        const polyline = L.polyline(
          [
            [s.origin_lat, s.origin_lng],
            [s.current_lat, s.current_lng],
            [s.dest_lat, s.dest_lng],
          ],
          {
            color: color,
            weight: isSelected ? 3 : 1.5,
            opacity: isSelected ? 0.9 : 0.4,
            dashArray: '4, 8',
          }
        ).addTo(map);
        linesRef.current.push(polyline);
      }
    });

    // Pan map to selected shipment if specified
    if (selectedShipment) {
      map.flyTo([selectedShipment.current_lat, selectedShipment.current_lng], 6, { duration: 1.2 });
      if (markersRef.current[selectedShipment.id]) {
        markersRef.current[selectedShipment.id].openPopup();
      }
    }
  }, [shipments, selectedShipment]);

  return (
    <div className="w-full h-full min-h-[420px] rounded-2xl overflow-hidden relative border border-slate-800 shadow-2xl">
      <div ref={mapRef} className="w-full h-full min-h-[420px] z-0" />
      {/* Map Legend Overlay */}
      <div className="absolute top-3 right-3 z-10 glass-panel p-3 rounded-xl border border-slate-800 text-[11px] space-y-1.5 backdrop-blur-md bg-slate-950/80">
        <div className="font-bold text-slate-200 mb-1">Status Legend</div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#22d3ee]" />
          <span className="text-slate-300">In Transit</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_6px_#fbbf24]" />
          <span className="text-slate-300">Out for Delivery</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400 shadow-[0_0_6px_#f43f5e]" />
          <span className="text-slate-300">Delayed</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
          <span className="text-slate-300">Delivered</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
          <span className="text-slate-300">At Hub</span>
        </div>
      </div>
    </div>
  );
}
