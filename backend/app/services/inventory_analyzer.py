class InventoryAnalyzerService:
    def analyze_inventory(self, inventory_items, warehouses):
        """
        Analyzes stock levels per SKU and warehouse, flagging reorder alerts,
        overstock items, dead-stock risks, and hub utilization metrics.
        """
        analyzed_items = []
        reorder_alerts_count = 0
        overstock_count = 0
        optimal_count = 0
        total_quantity = 0

        for item in inventory_items:
            total_quantity += item.quantity
            
            # Classification logic
            if item.quantity <= item.reorder_point:
                flag = "Reorder Alert"
                health_status = "Critical Low"
                reorder_alerts_count += 1
            elif item.quantity >= (item.reorder_point * 5):
                flag = "Overstock Flag"
                health_status = "Excess Inventory"
                overstock_count += 1
            elif item.quantity >= (item.reorder_point * 3.5):
                flag = "Dead-Stock Risk"
                health_status = "Slow Moving"
                overstock_count += 1
            else:
                flag = "Optimal Stock"
                health_status = "Healthy"
                optimal_count += 1

            wh_name = item.warehouse.location if item.warehouse else item.warehouse_id

            analyzed_items.append({
                "id": item.id,
                "sku": item.sku,
                "warehouse_id": item.warehouse_id,
                "warehouse_location": wh_name,
                "quantity": item.quantity,
                "reorder_point": item.reorder_point,
                "flag": flag,
                "health_status": health_status,
                "suggested_restock_qty": max(50, item.reorder_point * 3 - item.quantity) if item.quantity <= item.reorder_point else 0
            })

        # Warehouse utilization metrics
        warehouse_metrics = []
        for wh in warehouses:
            wh_items = [i for i in inventory_items if i.warehouse_id == wh.id]
            wh_qty = sum(i.quantity for i in wh_items)
            utilization_pct = round((wh_qty / wh.capacity) * 100, 1) if wh.capacity > 0 else 0.0

            warehouse_metrics.append({
                "id": wh.id,
                "location": wh.location,
                "capacity": wh.capacity,
                "total_stored_units": wh_qty,
                "utilization_pct": min(100.0, utilization_pct),
                "item_count": len(wh_items)
            })

        return {
            "summary": {
                "total_skus": len(inventory_items),
                "total_units": total_quantity,
                "reorder_alerts": reorder_alerts_count,
                "overstock_flags": overstock_count,
                "optimal_skus": optimal_count,
            },
            "warehouse_metrics": warehouse_metrics,
            "items": analyzed_items
        }

inventory_analyzer_instance = InventoryAnalyzerService()
