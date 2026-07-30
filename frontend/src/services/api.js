const API_BASE = "http://localhost:8000";

async function fetchJSON(url, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${url}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });
    if (!res.ok) {
      throw new Error(`API Error ${res.status}: ${res.statusText}`);
    }
    return await res.json();
  } catch (err) {
    console.error(`Fetch error for ${url}:`, err);
    throw err;
  }
}

export const api = {
  getShipments: (status) => fetchJSON(`/shipments${status ? `?status=${encodeURIComponent(status)}` : ""}`),
  getShipmentById: (id) => fetchJSON(`/shipments/${id}`),
  getCarriers: () => fetchJSON("/carriers"),
  getVehicles: () => fetchJSON("/vehicles"),
  getDrivers: () => fetchJSON("/drivers"),
  getWarehouses: () => fetchJSON("/warehouses"),
  getInventory: () => fetchJSON("/inventory"),
  getRoutes: () => fetchJSON("/routes"),
  getReturns: () => fetchJSON("/returns"),
  getExceptions: () => fetchJSON("/exceptions"),
  getNotifications: () => fetchJSON("/notifications"),
  
  // Simulator endpoints
  getSimulatorStatus: () => fetchJSON("/simulator/status"),
  toggleSimulator: () => fetchJSON("/simulator/toggle", { method: "POST" }),
  stepSimulator: () => fetchJSON("/simulator/step", { method: "POST" }),

  // Phase 3: AI Delay Risk Prediction endpoints
  predictDelay: (payload) => fetchJSON("/predict-delay", { method: "POST", body: JSON.stringify(payload) }),
  predictShipmentDelay: (shipmentId) => fetchJSON(`/predict-delay/shipment/${shipmentId}`),

  // Phase 4: Smart Route Suggestion endpoints
  getRouteSuggestions: (shipmentId) => fetchJSON(`/route-suggestions/shipment/${shipmentId}`),
  acceptRouteSuggestion: (shipmentId, payload) => fetchJSON(`/route-suggestions/shipment/${shipmentId}/accept`, { method: "POST", body: JSON.stringify(payload) }),
  rejectRouteSuggestion: (shipmentId) => fetchJSON(`/route-suggestions/shipment/${shipmentId}/reject`, { method: "POST" }),

  // Phase 5: Carrier Comparison Engine endpoints
  getCarrierComparison: (routeId) => fetchJSON(`/carrier-comparison${routeId ? `?route_id=${encodeURIComponent(routeId)}` : ""}`),
  getCarrierComparisonAllRoutes: () => fetchJSON("/carrier-comparison/routes"),

  // Phase 6: Inventory Monitoring endpoints
  getInventoryAnalytics: () => fetchJSON("/inventory/analytics"),
  restockInventoryItem: (inventoryId, quantity) => fetchJSON(`/inventory/${inventoryId}/restock`, { method: "POST", body: JSON.stringify({ quantity }) }),

  // Phase 7: Returns Management endpoints
  getReturnsAnalytics: () => fetchJSON("/returns/analytics"),
  scheduleBatchedReturn: (returnId, pairedShipmentId) => fetchJSON(`/returns/${returnId}/schedule-batch`, { method: "POST", body: JSON.stringify({ paired_shipment_id: pairedShipmentId }) }),

  // Phase 8: Exception & Alert Management endpoints
  getDetectedExceptions: () => fetchJSON("/exceptions/detected"),
  resolveException: (exceptionId, actionNote) => fetchJSON(`/exceptions/${exceptionId}/resolve`, { method: "POST", body: JSON.stringify({ action_note: actionNote }) }),

  // Phase 9: Fleet & Driver Management endpoints
  getFleetAnalytics: () => fetchJSON("/fleet/analytics"),
  toggleVehicleMaintenance: (vehicleId) => fetchJSON(`/fleet/vehicles/${vehicleId}/toggle-maintenance`, { method: "POST" }),
  resetDriverHours: (driverId) => fetchJSON(`/fleet/drivers/${driverId}/reset-hours`, { method: "POST" }),

  // Phase 10: Customer Notification Automation endpoints
  sendNotification: (payload) => fetchJSON("/notifications/send", { method: "POST", body: JSON.stringify(payload) }),

  // Phase 11: Analytics & Reporting endpoints
  getAnalyticsDashboard: () => fetchJSON("/analytics/dashboard"),

  // Phase 12: Command Center Master Dashboard endpoints
  getCommandCenterSummary: () => fetchJSON("/command-center/summary"),
};
