# ShipSight — Scaffold + Repair Prompts (Full Scope)

Copy-paste these directly into Claude Code. Sequenced by phase, per `SPEC.md` and `CLAUDE.md`.

---

## SCAFFOLD (run once, at the very start)

```
Read CLAUDE.md and SPEC.md before doing anything else.

Scaffold a Next.js app with: the full data model in lib/types.ts (all entities
listed in CLAUDE.md — CustomerContract through Profitability, plus the
Shipment status lifecycle as a typed enum), seed/mock data for every entity in
lib/mockData.ts, a shipment tracking dashboard page showing the live shipment
list, and placeholder API routes for delay-risk, route-suggestion, and
carrier-comparison. Use plain CSS (no Tailwind or CSS framework). No auth, no
final styling yet — just the bones, working end to end with mock data.
```

---

## REPAIR (use any time something breaks)

```
What I wanted: [describe]. What I got: [describe]. Fix only this. Don't
refactor anything else.
```

**Rule: never clear your Claude Code session when stuck. Repair in context. Session = memory.**

---

## EXTEND — Phase 1: Core AI Slice

**Delay Prediction:**
```
Add a real delay-risk scoring model to the placeholder API route at
app/api/delay-risk. Use scikit-learn trained on [dataset]. Output a risk score
plus a plain-language reason specific to each shipment's real attributes.
Keep the current route structure — only replace the placeholder logic.
```

**Route Suggestion:**
```
Add a route suggestion engine: given a shipment's origin/destination, suggest
an optimal alternative route based on distance, expected transit time, and
cost — using the Route entity in lib/types.ts. Add this as a new API route.
Add a "Suggested Route" section to the shipment detail page showing the
suggestion with an accept/reject confirmation control — never auto-applied.
```

**Carrier Comparison:**
```
Add a carrier ranking function that takes a shipment/route and returns the
top 3 carriers ranked by on-time rate, cost, and damage rate from the Carrier
model. Add a "Suggested Carrier" section to the shipment detail page showing
the top 3 with a manual confirm action.
```

---

## EXTEND — Phase 2: Operational Modules

**Inventory Monitoring:**
```
Add an inventory monitoring page showing stock levels per SKU per warehouse
from the Inventory model, with reorder-point alerts (flag any SKU below its
reorder_point) and a simple demand forecast per SKU based on historical mock
sales data. Add this as a new page — don't modify existing pages.
```

**Returns Management:**
```
Add a returns management module: track Return records linked to original
shipments, show return status and predicted return volume per product/region
on a new page. Add a way to schedule a return pickup that can be batched with
regular delivery routes. New page and API route only — don't modify existing
shipment pages.
```

**Exception Detection:**
```
Add a rule-based function that flags a shipment as an "exception" if it's
been stuck at the same status for longer than an expected threshold (define
reasonable thresholds per status stage). Include a suggested corrective
action for each exception type. Add as a new API route — don't modify
existing pages.
```

---

## EXTEND — Phase 3: Fleet & Communication

**Fleet & Driver Management:**
```
Add a fleet management page showing all Vehicles and Drivers: vehicle status,
current location, driver compliance hours, and load balancing flags (drivers
approaching hour limits). New page only.
```

**Customer Notification Automation:**
```
Add automated notification generation: when a shipment status changes or is
flagged at-risk, generate a plain-language customer notification message
(e.g. "Your delivery is delayed by 2 hours due to weather") and log it in
CustomerNotification. Show a notification log on the shipment detail page.
```

**Analytics & Reporting:**
```
Add an analytics page showing: on-time delivery rate by route/carrier/region,
delay-cause breakdown, cost-per-delivery trends, and return-rate trends —
using aggregated data from existing entities. Simple charts/tables, rule-based
aggregation only, no AI needed here. New page only.
```

---

## EXTEND — Phase 4: Integration & Polish

**Command Center:**
```
Create the Command Center dashboard unifying: active shipment counts, at-risk
count, inventory alerts, fleet utilization, return volume today, top-performing
carrier this week, and average delay time — pulling real data from every
module built so far. Grid of summary cards plus the live shipment table below.
```

**UI/UX Styling Pass (do this last, once, across the whole app):**
```
Apply a consistent visual design across all pages using plain CSS (no
framework). Direction: industrial control-tower aesthetic — deep navy/slate
background (#0F172A range), status colors (green/amber/red) reserved only for
risk/status meaning, monospace/semi-condensed font for data values, clean
sans-serif for headers. Turn status/alert text into colored badges. Turn risk
scores into a bar/ring indicator. Add one subtle pulsing "live" element on
active statuses only. Responsive down to mobile, visible keyboard focus
states. Don't change any data, logic, or component structure — visual pass
only. Show me a screenshot before making further changes.
```

---

## Suggested team split across phases

- Assign each teammate one full vertical module (e.g. one owns Delay Prediction + Route Suggestion, one owns Carrier Comparison + Inventory, one owns Exception Detection + Fleet, one owns Returns + Notifications + Analytics) rather than splitting by phase — this keeps merge conflicts low since each person mostly touches their own new files.
- Whoever finishes first starts the Command Center integration, since it depends on everyone else's API routes existing.
- The final UI/UX pass should be done by one person only, after everything else is merged into `main`, so the visual language stays consistent instead of fragmenting across modules.
