class ExceptionDetectorService:
    def detect_system_exceptions(self, exceptions_db, shipments_db, vehicles_db, drivers_db, inventory_db):
        """
        Scans system telemetry across all entities to detect breakdowns,
        severe delays, stockouts, and compliance violations, generating
        actionable corrective suggestions.
        """
        active_alerts = []

        # 1. Existing Logged Exceptions
        for ex in exceptions_db:
            active_alerts.append({
                "id": ex.id,
                "entity_id": ex.shipment_id,
                "category": "Shipment Exception",
                "type": ex.type,
                "detected_at": ex.detected_at.isoformat() if ex.detected_at else None,
                "status": ex.status,
                "suggested_action": ex.resolution or "Dispatch emergency field unit and recalculate ETA.",
                "severity": "Critical" if ex.type in ["Vehicle Breakdown", "Severe Weather"] else "Warning",
            })

        # 2. Real-time Scan: Vehicles in Maintenance
        for v in vehicles_db:
            if v.status == "Maintenance":
                active_alerts.append({
                    "id": f"EXP-VEH-{v.id}",
                    "entity_id": v.id,
                    "category": "Fleet Disruption",
                    "type": "Vehicle Mechanical Breakdown",
                    "detected_at": None,
                    "status": "Open",
                    "suggested_action": f"Reassign active driver to backup vehicle at {v.current_location} and schedule shop repair.",
                    "severity": "Critical",
                })

        # 3. Real-time Scan: Inventory Critical Low Stockouts
        for inv in inventory_db:
            if inv.quantity <= inv.reorder_point:
                active_alerts.append({
                    "id": f"EXP-INV-{inv.sku}",
                    "entity_id": inv.sku,
                    "category": "Inventory Alert",
                    "type": "Critical Stockout Risk",
                    "detected_at": None,
                    "status": "Open",
                    "suggested_action": f"Auto-issue emergency Purchase Order for +150 units of {inv.sku} to hub {inv.warehouse_id}.",
                    "severity": "Warning",
                })

        # 4. Real-time Scan: Driver Hours-of-Service (HOS) Violation
        for d in drivers_db:
            if d.compliance_status in ["Warning", "Violation"]:
                active_alerts.append({
                    "id": f"EXP-DRV-{d.id}",
                    "entity_id": d.id,
                    "category": "Driver Compliance",
                    "type": "HOS Shift Limit Violation",
                    "detected_at": None,
                    "status": "Open",
                    "suggested_action": f"Mandate immediate 10-hour rest period for {d.name} ({d.hours_worked} hrs logged) and assign relief driver.",
                    "severity": "Warning" if d.compliance_status == "Warning" else "Critical",
                })

        # Deduplicate alerts by ID
        unique_alerts = {a["id"]: a for a in active_alerts}.values()
        sorted_alerts = sorted(unique_alerts, key=lambda x: 0 if x["severity"] == "Critical" else 1)

        critical_count = sum(1 for a in sorted_alerts if a["severity"] == "Critical" and a["status"] != "Resolved")
        warning_count = sum(1 for a in sorted_alerts if a["severity"] == "Warning" and a["status"] != "Resolved")
        resolved_count = sum(1 for a in sorted_alerts if a["status"] == "Resolved")

        return {
            "summary": {
                "total_alerts": len(sorted_alerts),
                "critical_threats": critical_count,
                "warnings": warning_count,
                "resolved": resolved_count,
            },
            "alerts": list(sorted_alerts)
        }

exception_detector_instance = ExceptionDetectorService()
