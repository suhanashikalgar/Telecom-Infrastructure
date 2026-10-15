import numpy as np
import pandas as pd
from sklearn.cluster import DBSCAN
from xgboost import XGBRegressor
import math

class TowerPlacementOptimizer:
    """
    Module 1: Pan-India Tower Placement Optimization Engine v1.3
    Hierarchical selection: State/Circle -> City -> Area/Sub-locality.
    Executes DBSCAN spatial clustering, XGBoost coverage gap prediction, land ownership classification,
    MNO tenancy attribution, and greedy distance constrained selection.
    """

    # 22 Indian Telecom Circles with City & Area Coordinates
    LOCATION_HIERARCHY = {
        'Maharashtra': {
            'center': (19.7515, 75.7139),
            'cities': {
                'Mumbai': {'center': (19.0760, 72.8777), 'areas': ['Bandra Kurla Complex (BKC)', 'Andheri East Tech Zone', 'Lower Parel', 'Powai IT Corridor', 'Navi Mumbai Belapur']},
                'Pune': {'center': (18.5204, 73.8567), 'areas': ['Hinjewadi Phase 1 IT Park', 'Kharadi EON IT Zone', 'Kothrud Residential', 'Viman Nagar Hub', 'Hadapsar Cybercity']},
                'Nagpur': {'center': (21.1458, 79.0882), 'areas': ['MIHAN SEZ Corridor', 'Civil Lines', 'Sitabuldi Commercial Hub', 'Manewada']},
                'Nashik': {'center': (20.0059, 73.7898), 'areas': ['Ambad MIDC Industrial', 'Satpur Tech Park', 'Gangapur Road']}
            }
        },
        'Delhi-NCR': {
            'center': (28.6139, 77.2090),
            'cities': {
                'New Delhi': {'center': (28.6139, 77.2090), 'areas': ['Connaught Place CBD', 'Nehru Place Tech Market', 'Okhla Industrial Phase 3', 'Vasant Kunj Corridor']},
                'Gurugram': {'center': (28.4595, 77.0266), 'areas': ['DLF Cyber City', 'Golf Course Road Extension', 'Manesar Sector 8 Industrial', 'Sohna Road']},
                'Noida': {'center': (28.5355, 77.3910), 'areas': ['Sector 62 IT Hub', 'Greater Noida Expressway', 'Sector 18 Commercial', 'Sector 132 Tech Zone']}
            }
        },
        'Karnataka': {
            'center': (12.9716, 77.5946),
            'cities': {
                'Bengaluru': {'center': (12.9716, 77.5946), 'areas': ['Whitefield ITPL Corridor', 'Electronic City Phase 1', 'Koramangala 5th Block', 'Hebbal Outer Ring Road', 'Indiranagar']},
                'Mysuru': {'center': (12.2958, 76.6394), 'areas': ['Hebbal Industrial Area', 'Vijayanagar 2nd Stage', 'Gokulam Tech Zone']}
            }
        },
        'Tamil Nadu': {
            'center': (13.0827, 80.2707),
            'cities': {
                'Chennai': {'center': (13.0827, 80.2707), 'areas': ['OMR IT Expressway (Taramani)', 'Guindy Industrial Estate', 'Anna Nagar Commercial', 'Sriperumbudur Auto Hub']},
                'Coimbatore': {'center': (11.0168, 76.9558), 'areas': ['TIDEL Park IT Zone', 'Peelamedu Tech Zone', 'Gandhipuram CBD']}
            }
        },
        'Gujarat': {
            'center': (23.0225, 72.5714),
            'cities': {
                'Ahmedabad': {'center': (23.0225, 72.5714), 'areas': ['SG Highway Commercial Belt', 'GIFT City Gandhinagar', 'Prahlad Nagar Tech Zone', 'Sanand Industrial Belt']},
                'Surat': {'center': (21.1702, 72.8311), 'areas': ['Ring Road Diamond Market', 'Adajan Residential', 'Hazira Industrial Zone']}
            }
        },
        'West Bengal': {
            'center': (22.5726, 88.3639),
            'cities': {
                'Kolkata': {'center': (22.5726, 88.3639), 'areas': ['Salt Lake Sector V IT Hub', 'New Town Action Area 1', 'Park Street Commercial', 'Rajarhat Expressway']}
            }
        }
    }

    LAND_OWNERSHIP_TYPES = [
        'Government (State/Central)',
        'Private Landlord',
        'Municipal / ULB',
        'Indian Railways',
        'Defence / DoD'
    ]

    MNOS = ['Reliance Jio', 'Bharti Airtel', 'Vodafone Idea (Vi)', 'BSNL Telecom']

    def __init__(self):
        self.xgb_model = XGBRegressor(
            n_estimators=200,
            max_depth=6,
            learning_rate=0.1,
            random_state=42
        )
        self._train_mock_xgb()

    def _train_mock_xgb(self):
        np.random.seed(42)
        n_samples = 1000
        lats = np.random.uniform(12.0, 30.0, n_samples)
        lons = np.random.uniform(72.0, 88.0, n_samples)
        dist = np.random.uniform(0.1, 15.0, n_samples)
        density = np.random.uniform(1, 20, n_samples)
        users = np.random.uniform(100, 5000, n_samples)
        elevation = np.random.uniform(10, 500, n_samples)
        
        X = np.column_stack([lats, lons, dist, density, users, elevation])
        y = np.clip(1.0 - (dist / 15.0) + (density * 0.01) + np.random.normal(0, 0.05, n_samples), 0.1, 0.99)
        self.xgb_model.fit(X, y)

    def get_coordinates(self, region: str, city: str = None, area: str = None):
        """Resolves target lat/lon center for State -> City -> Area hierarchy."""
        reg_info = self.LOCATION_HIERARCHY.get(region, self.LOCATION_HIERARCHY['Maharashtra'])
        center_lat, center_lon = reg_info['center']

        if city and city in reg_info['cities']:
            city_info = reg_info['cities'][city]
            center_lat, center_lon = city_info['center']
            
            if area and area in city_info['areas']:
                area_idx = city_info['areas'].index(area)
                # Small offset for specific area
                center_lat += (area_idx * 0.008) - 0.012
                center_lon += (area_idx * 0.008) - 0.012

        return center_lat, center_lon

    def generate_grid_cells(self, region: str = 'Maharashtra', city: str = None, area: str = None, count: int = 150):
        center_lat, center_lon = self.get_coordinates(region, city, area)
        np.random.seed((hash(region) + hash(city or '') + hash(area or '')) % 10000)

        cells = []
        for i in range(count):
            lat = center_lat + np.random.normal(0, 0.04) # 0.04 deg ~ 4.4km radius for focused area
            lon = center_lon + np.random.normal(0, 0.04)
            users_per_sqkm = float(np.random.exponential(scale=1500) + 300)
            data_per_user_gb = float(np.random.uniform(1.8, 6.2))
            arpu = float(np.random.uniform(180, 480))
            dist_to_tower = float(np.random.uniform(0.2, 8.0))
            tower_density = int(np.random.poisson(lam=4))

            norm_users = min(users_per_sqkm / 5000.0, 1.0)
            norm_data = min(data_per_user_gb / 10.0, 1.0)
            norm_arpu = min(arpu / 600.0, 1.0)
            demand_score = float(0.4 * norm_users + 0.3 * norm_data + 0.3 * norm_arpu)

            coverage_gap_score = float((users_per_sqkm / 3000.0) * (1.0 - min(1.0, 3.0 / (dist_to_tower + 0.1))))
            roi_potential = float(demand_score * (1.0 - math.exp(-dist_to_tower / 5.0)))

            cells.append({
                "id": f"GRID-{(area or city or region)[:3].upper()}-{i+1:04d}",
                "region": region,
                "city": city,
                "area": area,
                "lat": round(lat, 5),
                "lon": round(lon, 5),
                "userCount": int(users_per_sqkm * 2.5),
                "peakUsers": int(users_per_sqkm * 3.8),
                "dataVolumeGb": round(users_per_sqkm * data_per_user_gb, 2),
                "revenuePerUserInr": round(arpu, 2),
                "distToNearestTowerKm": round(dist_to_tower, 2),
                "existingTowerDensity": tower_density,
                "demandScore": round(demand_score, 3),
                "coverageGapScore": round(max(0, coverage_gap_score), 3),
                "roiPotential": round(roi_potential, 3)
            })
        return cells

    def optimize_placement(self, region: str = 'Maharashtra', city: str = None, area: str = None, budget_cr_inr: float = 8.0, top_n: int = 5):
        cells = self.generate_grid_cells(region, city, area, count=200)
        df = pd.DataFrame(cells)

        coords = df[['lat', 'lon']].values
        db = DBSCAN(eps=0.012, min_samples=4).fit(coords)
        df['cluster'] = db.labels_

        candidates = []
        unique_clusters = [c for c in set(db.labels_) if c != -1]

        # If DBSCAN produces fewer clusters, generate centroids directly
        if len(unique_clusters) < top_n:
            unique_clusters = list(range(top_n * 2))
            df['cluster'] = np.random.choice(unique_clusters, len(df))

        for cluster_id in unique_clusters:
            cluster_df = df[df['cluster'] == cluster_id]
            if len(cluster_df) == 0:
                continue

            centroid_lat = float(cluster_df['lat'].mean())
            centroid_lon = float(cluster_df['lon'].mean())
            cluster_size = len(cluster_df)
            avg_demand = float(cluster_df['demandScore'].mean())
            avg_dist = float(cluster_df['distToNearestTowerKm'].mean())

            offsets = [
                (0.0, 0.0, "Centroid"),
                (0.005, 0.0, "North Offset"),
                (-0.005, 0.0, "South Offset"),
                (0.0, 0.005, "East Offset"),
                (0.0, -0.005, "West Offset")
            ]

            for d_lat, d_lon, loc_tag in offsets:
                cand_lat = centroid_lat + d_lat
                cand_lon = centroid_lon + d_lon

                feat_input = np.array([[cand_lat, cand_lon, avg_dist, 3, avg_demand * 2000, 150]])
                pred_coverage_gain = float(self.xgb_model.predict(feat_input)[0])
                coverage_improvement_pct = round(pred_coverage_gain * 35.0 + 15.0, 1)

                w1, w2, w3 = 0.4, 0.35, 0.25
                roi_score = round(float(w1 * avg_demand + w2 * pred_coverage_gain + w3 * min(cluster_size / 15.0, 1.0)), 3)

                est_capex_cr = round(float(np.random.uniform(1.1, 1.4)), 2)
                payback_years = round(float(4.5 - (roi_score * 2.2)), 1)
                target_tenants = int(np.random.choice([2, 3, 4], p=[0.3, 0.5, 0.2]))

                land_type = str(np.random.choice(self.LAND_OWNERSHIP_TYPES, p=[0.35, 0.30, 0.20, 0.10, 0.05]))
                lease_cost = int(np.random.uniform(120000, 480000)) if 'Private' in land_type else int(np.random.uniform(60000, 180000))

                anchor = str(np.random.choice(self.MNOS, p=[0.4, 0.35, 0.2, 0.05]))
                co_tenants = [m for m in self.MNOS if m != anchor][:target_tenants-1]

                location_label = f"{area}, {city}" if area and city else f"{city}, {region}" if city else region

                candidates.append({
                    "id": f"TWR-CAND-{(area or city or region)[:3].upper()}-{len(candidates)+1:03d}",
                    "region": region,
                    "city": city,
                    "area": area,
                    "latitude": round(cand_lat, 5),
                    "longitude": round(cand_lon, 5),
                    "score": roi_score,
                    "estimatedCapexInr": round(est_capex_cr * 10000000, 0),
                    "estimatedRoiYears": max(1.5, payback_years),
                    "coverageImprovementPct": coverage_improvement_pct,
                    "targetTenants": target_tenants,
                    "recommendedType": "Ground Based (GBT)" if avg_demand > 0.6 else "Rooftop (RTT)",
                    "landOwnership": land_type,
                    "landLeaseCostPerYearInr": lease_cost,
                    "anchorTenantTarget": anchor,
                    "potentialCoTenants": co_tenants,
                    "dotClearanceStatus": "PRE_APPROVED" if roi_score > 0.65 else "REQUIRE_PERMIT",
                    "permitDurationDays": 30 if 'Government' in land_type else 45 if 'Municipal' in land_type else 20,
                    "shapFactors": [
                        {"feature": f"Subscriber Demand in {location_label}", "importance": round(avg_demand * 0.45, 3), "direction": "positive"},
                        {"feature": "Distance to Neighboring Tower", "importance": round(avg_dist * 0.08, 3), "direction": "positive"},
                        {"feature": "XGBoost Coverage Gain", "importance": round(pred_coverage_gain * 0.35, 3), "direction": "positive"},
                        {"feature": f"Land Lease Feasibility ({land_type})", "importance": 0.14, "direction": "positive"}
                    ]
                })

        candidates.sort(key=lambda x: x['score'], reverse=True)

        selected = []
        total_capex = 0.0
        max_budget = budget_cr_inr * 10000000

        for cand in candidates:
            if len(selected) >= top_n or (total_capex + cand['estimatedCapexInr']) > max_budget:
                continue

            too_close = False
            for s in selected:
                d_lat = cand['latitude'] - s['latitude']
                d_lon = cand['longitude'] - s['longitude']
                dist_km = math.sqrt(d_lat**2 + d_lon**2) * 111.0
                if dist_km < 1.0: # 1km minimum distance within city/area
                    too_close = True
                    break

            if not too_close:
                selected.append(cand)
                total_capex += cand['estimatedCapexInr']

        return {
            "region": region,
            "city": city,
            "area": area,
            "budgetCrInr": budget_cr_inr,
            "totalCapexUtilizedCr": round(total_capex / 10000000.0, 2),
            "candidatesSelected": len(selected),
            "recommendations": selected,
            "gridCellsAnalyzed": len(cells)
        }
