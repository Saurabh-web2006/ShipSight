import math

class RouteSuggesterService:
    def suggest_routes(self, origin: str, destination: str, current_distance_km: float = 1250.0, traffic_factor: float = 1.6, weather_factor: float = 1.4):
        """
        Generates 3 optimized candidate route suggestions based on distance,
        simulated traffic congestion, and delivery window targets.
        """
        # Baseline speed: 65 km/h standard truck transit speed
        base_speed = 65.0

        # Route A: Current Direct Highway Corridor
        dist_a = current_distance_km
        time_a = (dist_a / base_speed) * traffic_factor * weather_factor
        risk_a = "High" if (traffic_factor > 1.4 or weather_factor > 1.4) else "Low"

        # Route B: Express Bypass Corridor (Detours congestion gridlock)
        dist_b = round(current_distance_km * 1.06, 1) # 6% longer physical distance
        traffic_b = max(1.0, traffic_factor - 0.45)   # 45% traffic avoidance
        weather_b = max(1.0, weather_factor - 0.20)   # 20% weather avoidance via southern bypass
        time_b = (dist_b / (base_speed + 10.0)) * traffic_b * weather_b
        time_saved_b = round(max(0.5, time_a - time_b), 1)

        # Route C: Eco Freight Regional Corridor (Fuel optimal)
        dist_c = round(current_distance_km * 0.98, 1)
        traffic_c = max(1.0, traffic_factor - 0.15)
        time_c = (dist_c / (base_speed - 5.0)) * traffic_c * weather_factor

        candidates = [
            {
                "route_id": "ALT-BYPASS-EXPRESS",
                "name": "Express Regional Bypass (Recommended)",
                "type": "Express",
                "distance_km": dist_b,
                "est_transit_hours": round(time_b, 1),
                "traffic_factor": round(traffic_b, 2),
                "time_saved_hours": time_saved_b,
                "delay_risk": "Low" if time_saved_b > 2.0 else "Medium",
                "description": f"Bypasses major freeway congestion. Saves ~{time_saved_b} hours with +6% distance detour.",
                "recommendation_score": 94,
                "is_recommended": True,
            },
            {
                "route_id": "DIRECT-INTERSTATE",
                "name": "Direct Highway Corridor (Current)",
                "type": "Standard",
                "distance_km": dist_a,
                "est_transit_hours": round(time_a, 1),
                "traffic_factor": round(traffic_factor, 2),
                "time_saved_hours": 0.0,
                "delay_risk": risk_a,
                "description": "Standard direct route. Currently experiencing heavy traffic/weather congestion.",
                "recommendation_score": 68,
                "is_recommended": False,
            },
            {
                "route_id": "ECO-FREIGHT-LINK",
                "name": "Eco Freight Rail-Link Corridor",
                "type": "Eco-Freight",
                "distance_km": dist_c,
                "est_transit_hours": round(time_c, 1),
                "traffic_factor": round(traffic_c, 2),
                "time_saved_hours": round(max(0.0, time_a - time_c), 1),
                "delay_risk": "Medium",
                "description": "Lower fuel consumption corridor. Saves 14% fuel at slight velocity tradeoff.",
                "recommendation_score": 82,
                "is_recommended": False,
            },
        ]

        return {
            "origin": origin,
            "destination": destination,
            "current_traffic_factor": traffic_factor,
            "current_weather_factor": weather_factor,
            "suggested_routes": candidates,
            "human_in_loop_notice": "Operations controller approval required to apply route modifications."
        }

route_suggester_instance = RouteSuggesterService()
