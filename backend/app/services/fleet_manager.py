class FleetManagerService:
    def analyze_fleet_and_drivers(self, vehicles_db, drivers_db, shipments_db):
        """
        Analyzes vehicle maintenance status, driver hours-of-service compliance,
        and generates load balancing recommendations across logistics hubs.
        """
        driver_map = {d.id: d for d in drivers_db}
        
        vehicle_list = []
        active_vehicles = 0
        maintenance_vehicles = 0
        idle_vehicles = 0
        total_capacity = 0.0

        for v in vehicles_db:
            total_capacity += v.capacity
            if v.status == "Active":
                active_vehicles += 1
            elif v.status == "Maintenance":
                maintenance_vehicles += 1
            else:
                idle_vehicles += 1

            driver_obj = driver_map.get(v.driver_id)
            driver_name = driver_obj.name if driver_obj else "Unassigned"
            driver_status = driver_obj.compliance_status if driver_obj else "N/A"

            vehicle_list.append({
                "id": v.id,
                "type": v.type,
                "capacity": v.capacity,
                "current_location": v.current_location,
                "status": v.status,
                "driver_id": v.driver_id,
                "driver_name": driver_name,
                "driver_compliance": driver_status,
            })

        driver_list = []
        compliant_drivers = 0
        warning_drivers = 0
        violation_drivers = 0

        for d in drivers_db:
            if d.compliance_status == "Compliant":
                compliant_drivers += 1
            elif d.compliance_status == "Warning":
                warning_drivers += 1
            else:
                violation_drivers += 1

            # HOS shift utilization percentage (based on 60-hour max legal limit)
            hos_utilization = round(min(100.0, (d.hours_worked / 60.0) * 100), 1)

            driver_list.append({
                "id": d.id,
                "name": d.name,
                "hours_worked": d.hours_worked,
                "compliance_status": d.compliance_status,
                "hos_utilization_pct": hos_utilization,
                "remaining_hours": max(0.0, round(60.0 - d.hours_worked, 1)),
            })

        # Load Balancing Analysis
        load_balance_suggestions = []
        unassigned_drivers = [d for d in driver_list if d["compliance_status"] == "Compliant" and not any(v["driver_id"] == d["id"] for v in vehicle_list)]
        unassigned_vehicles = [v for v in vehicle_list if v["status"] == "Active" and not v["driver_id"]]

        for v in unassigned_vehicles:
            matched_drv = unassigned_drivers.pop(0) if unassigned_drivers else None
            if matched_drv:
                load_balance_suggestions.append({
                    "vehicle_id": v["id"],
                    "vehicle_type": v["type"],
                    "location": v["current_location"],
                    "recommended_driver_id": matched_drv["id"],
                    "recommended_driver_name": matched_drv["name"],
                    "reason": f"Assign compliant driver {matched_drv['name']} ({matched_drv['remaining_hours']}h remaining) to active {v['type']} at {v['current_location']} to optimize fleet throughput."
                })

        return {
            "summary": {
                "total_vehicles": len(vehicles_db),
                "active_vehicles": active_vehicles,
                "maintenance_vehicles": maintenance_vehicles,
                "idle_vehicles": idle_vehicles,
                "total_fleet_capacity": total_capacity,
                "total_drivers": len(drivers_db),
                "compliant_drivers": compliant_drivers,
                "warning_drivers": warning_drivers,
                "violation_drivers": violation_drivers,
            },
            "load_balance_suggestions": load_balance_suggestions,
            "vehicles": vehicle_list,
            "drivers": driver_list
        }

fleet_manager_instance = FleetManagerService()
