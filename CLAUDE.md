# CLAUDE.md

## Project Overview
ShipSight — an AI-powered unified command center for shipment, inventory, and fleet operations. Full feature set and phased build order: `SPEC.md`.

## Tech Stack
- Frontend: Next.js
- Backend/DB: Supabase (Postgres)
- ML: Python (scikit-learn), served via API routes, for delay prediction and demand forecasting
- Styling: Plain CSS / CSS Modules only. **Do not use Tailwind or any CSS framework.**
- Do not swap any of these without team agreement.

## Commands
- `git pull` — before starting any session
- `git add . && git commit -m "<description>" && git push` — after finishing a chunk of work
- `npm run dev` — run frontend locally
- `python scripts/train_model.py` — retrain the delay-risk model
- (Add exact test/lint commands here as they're set up)

## Code Style
- Keep components small and named clearly after the entity they represent (e.g. `ShipmentCard`, `InventoryAlertBadge`, `FleetStatusPanel`).
- No inline magic numbers for thresholds — define them as named constants.
- Comment any rule-based/threshold logic with the *why*, not just the *what*.
- Shared visual tokens (colors, spacing, fonts) live as CSS variables in a global stylesheet — don't hardcode hex values in component files.

## Full Entity Model

```
CustomerContract  (id, customer_id, terms, start_date, end_date)
CustomerIndent    (id, contract_id, requested_by, pickup_location, drop_location, requested_date, cargo_details)
LoadPlan          (id, indent_ids[], planned_date, consolidation_notes)
Shipment          (id, load_plan_id, origin, destination, status [enum: lifecycle below], status_updated_at,
                   eta, actual_delivery, delay_risk_score, delay_reason, carrier_id, weight_kg)
Trip              (id, shipment_id, vehicle_id, origin_location, destination_location,
                   scheduled_departure, scheduled_arrival, actual_departure, actual_arrival)
Vehicle           (id, registration_number, vehicle_type, capacity_kg, carrier_id, driver_id, status, current_location)
Driver            (id, name, license_number, years_experience, hours_worked, compliance_status)
Carrier           (id, name, fleet_size, on_time_percentage, avg_cost_per_shipment, damage_rate)
Route             (id, origin, destination, distance_km, avg_transit_time, suggested_alternative_id)
Warehouse         (id, location, capacity)
Inventory         (sku, warehouse_id, quantity, reorder_point, demand_forecast)
Return            (id, original_shipment_id, reason, status, pickup_scheduled_at, predicted_volume)
Exception         (id, shipment_id, type, detected_at, resolution, status)
CustomerNotification (id, shipment_id_or_return_id, message, sent_at)
DeliveryPOD       (id, shipment_id, delivered_at, pod_document_url, received_by)
VendorSettlement  (id, trip_id, carrier_id, amount, settled_at, status)
CustomerInvoice   (id, shipment_id, amount, invoice_date, status)
Payment           (id, invoice_id, amount_received, received_at)
Profitability     (id, shipment_id, revenue, cost, margin)
```

### Shipment Status Lifecycle
```
Indent Received → Validated → Planned → Sourcing in Progress → Vehicle Assigned →
Vehicle En Route to Pickup → Vehicle Reported → Loading Started → Loaded →
Dispatched → In Transit → At Risk → Destination Reached → Unloading → Delivered →
POD Pending → POD Received → Vendor Settled → Customer Billed → Payment Received → Closed
```
Validate transitions against this defined sequence — don't treat `status` as free text. `At Risk` is a flag state (not sequential), settable between `Dispatched` and `Destination Reached`.

## Feature-to-Module Map (all in scope — see SPEC.md for full descriptions)

| # | Feature | AI-powered? |
|---|---|---|
| 1 | Data Ingestion Layer | No |
| 2 | Shipment Tracking Dashboard | No |
| 3 | Delay Prediction | Yes (ML model) |
| 4 | Route Suggestion | Hybrid (algorithm + LLM explanation) |
| 5 | Carrier Comparison | Hybrid (ranking algorithm + LLM rationale) |
| 6 | Inventory Monitoring | Yes (demand forecasting) |
| 7 | Returns Management | Yes (volume prediction), rest rule-based |
| 8 | Exception & Alert Management | Rule-based detection, LLM for resolution suggestion text |
| 9 | Fleet & Driver Management | Rule-based |
| 10 | Customer Notification Automation | Yes (LLM text generation) |
| 11 | Analytics & Reporting | Rule-based (aggregation only) |
| 12 | Command Center Dashboard | Aggregates all of the above |

**Rule:** An LLM must never directly control a state transition, reroute, or auto-dispatch. Every consequential action needs a human confirmation step in the UI.

## Build Order (phased)

**Phase 1 — Core AI slice**
1. Data model + seed/mock data across all entities
2. Shipment tracking dashboard
3. Delay prediction model (real dataset)
4. Route suggestion engine
5. Carrier comparison engine

**Phase 2 — Operational modules**
6. Inventory monitoring + alerts
7. Returns management module
8. Exception detection + resolution suggestions

**Phase 3 — Fleet & communication**
9. Fleet & driver management view
10. Customer notification automation
11. Analytics & reporting dashboard

**Phase 4 — Integration & polish**
12. Command Center (unifies everything)
13. Full UI/UX styling pass (see below)

## UI/UX Direction
Industrial control-tower aesthetic, not a soft consumer SaaS look.
- Background: deep navy/slate shell (~#0F172A range).
- Status colors (green/amber/red) reserved only for risk/status meaning — not decorative elsewhere.
- Typography: monospace/semi-condensed for data values (IDs, scores, routes, timestamps); clean sans-serif for headers/labels.
- Status/alert values as colored badges, not plain text.
- Risk scores shown with a bar/ring indicator alongside the number.
- One subtle "live" signal (e.g. pulsing dot on active statuses) — the only animated element; everything else stays calm and static.
- Responsive down to mobile. Visible keyboard focus states.
- Consistent across all 12 feature pages — one person should own the styling pass so it doesn't fragment across modules.

## Git / Team Workflow
- Each teammate works on a feature branch (`feature/<module-name>`), not directly on `main`. Open a PR to merge.
- Commit messages describe what changed, not "updates."
- Pull before starting a session; resolve conflicts before continuing if another teammate touched the same file.
- Large files (trained models, raw CSVs) should go in `.gitignore` once initial versions are committed — don't keep re-committing full copies on every retrain.

## Data
Use real datasets (Kaggle logistics/supply chain) wherever possible for delay-prediction and demand-forecasting models. Where real data isn't available for a module (e.g. fleet telemetry, returns volume), use clearly-labeled seeded/mock data — don't blend fake data into "live" views without making that distinction internally understood by the team.

## Do Not
- Do not use Tailwind CSS or any CSS framework — plain CSS / CSS Modules only.
- Do not let AI/LLM calls directly trigger state changes, rerouting, or dispatch actions.
- Do not push directly to `main`.
- Do not silently narrow scope back to a partial feature set without team agreement — full scope is the target per `SPEC.md`.

## Demo Target
See `SPEC.md` "Done =" criteria — all 12 features functional, Command Center integrating live data across shipments, inventory, fleet, and returns, with a consistent styled UI.
