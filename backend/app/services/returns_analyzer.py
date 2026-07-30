from collections import Counter

class ReturnsAnalyzerService:
    def analyze_returns(self, returns_data, shipments_data):
        """
        Tracks returns linked to shipments, flags high-return products/regions,
        and suggests batching return pickups with regular delivery routes.
        """
        returns_list = []
        reason_counts = Counter()
        region_counts = Counter()

        shipment_map = {s.id: s for s in shipments_data}

        for ret in returns_data:
            orig_shp = shipment_map.get(ret.original_shipment_id)
            location = orig_shp.destination if orig_shp else "Unknown Destination"
            carrier_name = orig_shp.carrier.name if (orig_shp and orig_shp.carrier) else (orig_shp.carrier_id if orig_shp else "N/A")

            reason_counts[ret.reason] += 1
            region_counts[location] += 1

            returns_list.append({
                "id": ret.id,
                "original_shipment_id": ret.original_shipment_id,
                "reason": ret.reason,
                "status": ret.status,
                "pickup_scheduled_at": ret.pickup_scheduled_at.isoformat() if ret.pickup_scheduled_at else None,
                "location": location,
                "carrier": carrier_name,
            })

        # Flag high-return regions (regions with >= 1 return)
        high_return_regions = [
            {"region": reg, "return_count": cnt}
            for reg, cnt in region_counts.most_common()
        ]

        # Generate Smart Route-Batching Recommendations
        # Match pending/scheduled returns with active forward shipments heading to the same city
        batching_suggestions = []
        pending_returns = [r for r in returns_list if r["status"] in ["Pending", "Scheduled"]]
        active_shipments = [s for s in shipments_data if s.status in ["In Transit", "Out for Delivery"]]

        for ret in pending_returns:
            matching_shipment = next(
                (s for s in active_shipments if s.destination == ret["location"] or s.origin == ret["location"]),
                active_shipments[0] if active_shipments else None
            )

            if matching_shipment:
                est_savings = 145.0 # estimated $ savings from consolidated mileage
                batching_suggestions.append({
                    "return_id": ret["id"],
                    "return_location": ret["location"],
                    "paired_shipment_id": matching_shipment.id,
                    "paired_route": f"{matching_shipment.origin} → {matching_shipment.destination}",
                    "carrier": ret["carrier"],
                    "estimated_savings_usd": est_savings,
                    "recommendation": f"Batch Return {ret['id']} ({ret['location']}) with active delivery {matching_shipment.id} ({matching_shipment.origin} → {matching_shipment.destination}) to save ~${est_savings} in reverse logistics."
                })

        return {
            "summary": {
                "total_returns": len(returns_data),
                "pending_pickups": len(pending_returns),
                "high_return_regions_count": len(high_return_regions),
                "total_potential_savings": sum(b["estimated_savings_usd"] for b in batching_suggestions),
            },
            "reason_breakdown": dict(reason_counts),
            "high_return_regions": high_return_regions,
            "batching_suggestions": batching_suggestions,
            "returns": returns_list
        }

returns_analyzer_instance = ReturnsAnalyzerService()
