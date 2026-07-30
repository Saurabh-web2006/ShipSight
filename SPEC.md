# Spec — ShipSight (Full Scope)

**Project name**
ShipSight — AI-Powered Unified Command Center for Shipment, Inventory & Fleet Operations

**Problem**
Logistics and e-commerce companies operate across fragmented systems: shipment tracking, inventory, and fleet/route data live in separate tools with no unified real-time view. Delays are discovered after they happen. Route planning is manual. Companies using multiple carriers can't easily compare performance. Returns are tracked separately from forward shipments. Analytics are backward-looking, not real-time decision support.

**Solution**
A unified, AI-powered dashboard giving logistics companies a single real-time view of shipments, inventory, fleet, and returns — with predictive alerts, carrier comparison, and route optimization, instead of just historical reporting.

**Full Feature Set (all in scope)**

1. Data Ingestion Layer — real dataset-driven, plus simulated live feeds
2. Shipment Tracking Dashboard — status, location, ETA, assigned carrier
3. AI Delay Prediction — risk score + plain-language reason per shipment
4. Smart Route Suggestion — optimal routes based on traffic/delivery windows/cost
5. Carrier Comparison Engine — ranked carrier recommendation per shipment
6. Inventory Monitoring — stock levels, reorder alerts, demand forecasting
7. Returns Management (Reverse Logistics) — return tracking, volume prediction, pickup optimization
8. Exception & Alert Management — detection, impact assessment, corrective action suggestions
9. Fleet & Driver Management — vehicle/driver status, compliance hours, load balancing
10. Customer Notification Automation — automated status updates (shipments + returns)
11. Analytics & Reporting — on-time rate, delay-cause breakdown, cost-per-delivery, return-rate trends
12. Command Center Dashboard — unifies everything into one real-time screen

**Core flow (primary demo path)**
Open Command Center → see live system-wide health (active shipments, at-risk count, inventory alerts, fleet status, return volume, top carrier) → drill into an at-risk shipment → see AI risk explanation + suggested route + suggested carrier → confirm reassignment → see it reflected across inventory/fleet/notifications.

**Stack**
Next.js + Supabase (Postgres) + Python (scikit-learn) for ML models. Plain CSS / CSS Modules only — no Tailwind or CSS framework.

**UI/UX direction**
Industrial control-tower aesthetic — deep navy/slate shell, status colors (green/amber/red) reserved for meaning only, monospace/semi-condensed type for data values, colored status badges, risk bars/rings, one subtle live-pulse element. Responsive down to mobile, visible keyboard focus states.

**Done =**
Live URL (or local demo). All 12 features functional against real/seeded data — not just the delay-prediction/carrier-comparison slice. Command Center shows live counts across shipments, inventory, fleet, and returns. Full styled UI (no framework), consistent across all pages. Demo runs end-to-end without crashes.

**Build order (phased — see CLAUDE.md for detail)**
Phase 1: Data model + ingestion → Shipment tracking → Delay prediction → Route suggestion → Carrier comparison
Phase 2: Inventory monitoring → Returns management → Exception detection
Phase 3: Fleet/driver management → Customer notifications → Analytics & reporting
Phase 4: Command Center integration → full UI/UX styling pass

---
Fill every bracket before you code. A vague spec produces a vague product.
