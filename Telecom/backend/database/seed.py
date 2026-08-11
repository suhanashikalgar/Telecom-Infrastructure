import os
import json
import numpy as np
import pandas as pd
from sqlalchemy.orm import Session
from backend.database.db import engine, SessionLocal, Base
from backend.database import models

def seed_database():
    """Initializes DB schemas and ingests data/raw datasets into structured DB tables."""
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()
    
    # Check if already seeded
    if db.query(models.Tower).count() > 0:
        print("Database already contains records. Skipping initial seed.")
        db.close()
        return

    tower_csv = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'data', 'raw', 'tower_master_500.csv')
    metrics_csv = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'data', 'raw', 'daily_metrics_sample.csv')
    
    if not os.path.exists(tower_csv):
        print(f"Dataset {tower_csv} not found. DB initialized empty.")
        db.close()
        return
        
    df_towers = pd.read_csv(tower_csv)
    df_metrics = pd.read_csv(metrics_csv) if os.path.exists(metrics_csv) else pd.DataFrame()
    
    # Compute per-tower telemetry summary stats
    telemetry_summary = {}
    if not df_metrics.empty:
        grouped = df_metrics.groupby('tower_id').agg({
            'avg_rsrp_dbm': 'mean',
            'critical_alarms_count': 'sum',
            'total_outage_minutes': 'sum',
            'power_consumption_kwh': 'mean',
            'avg_concurrent_users': 'mean',
            'total_data_volume_gb': 'mean'
        }).reset_index()
        for _, row in grouped.iterrows():
            telemetry_summary[row['tower_id']] = row.to_dict()
            
    # Seed Sites, Towers, Equipment, and Land Parcels
    for idx, row in df_towers.iterrows():
        t_id = row['tower_id']
        city = row['city']
        state = row.get('state', 'State')
        region = row.get('region', 'Region')
        lat = float(row['latitude'])
        lon = float(row['longitude'])
        ownership = str(row.get('land_ownership', 'UNKNOWN')).upper()
        if 'GOVT' in ownership or 'GOVERNMENT' in ownership:
            ownership = 'GOVERNMENT'
        elif 'PRIVATE' in ownership:
            ownership = 'PRIVATE'
        elif 'PSU' in ownership:
            ownership = 'PSU'
        elif 'MUNICIPAL' in ownership:
            ownership = 'MUNICIPAL'
        else:
            ownership = 'UNKNOWN'
            
        site_id = f"SITE-{t_id}"
        
        # Calculate Site Feasibility Score & Status
        t_summary = telemetry_summary.get(t_id, {})
        alarms = t_summary.get('critical_alarms_count', 0)
        outage_mins = t_summary.get('total_outage_minutes', 0)
        rsrp = t_summary.get('avg_rsrp_dbm', -85.0)
        
        # Calculate failure probability based on telemetry
        fail_prob = min(0.95, max(0.02, (alarms * 0.05) + (outage_mins / 500.0) + (1.0 if rsrp < -100 else 0.0)))
        fail_risk = "P1_CRITICAL" if fail_prob >= 0.80 else ("P2_HIGH" if fail_prob >= 0.50 else ("P3_MEDIUM" if fail_prob >= 0.25 else "P4_LOW"))
        status = "CONGESTED" if fail_prob > 0.60 else ("MAINTENANCE" if alarms > 10 else "ACTIVE")
        
        # Create Site
        site_obj = models.Site(
            site_id=site_id,
            name=f"{city} Cell Site {idx+1}",
            city=city,
            state=state,
            region=region,
            latitude=lat,
            longitude=lon,
            elevation_m=float(row.get('elevation_m', 50.0)),
            terrain_type=str(row.get('terrain_type', 'Flat')),
            population_density=float(row.get('population_density', 5000.0)),
            commercial_zone=bool(row.get('commercial_zone', True)),
            land_ownership=ownership,
            site_feasibility="PASS" if fail_prob < 0.6 else "CONDITIONAL",
            overall_score=round(100.0 - (fail_prob * 40.0), 1)
        )
        db.add(site_obj)
        
        # Create Tower
        tower_obj = models.Tower(
            tower_id=t_id,
            site_id=site_id,
            tower_height_m=float(row.get('tower_height_m', 35.0)),
            tower_type=str(row.get('tower_type', 'GROUND_BASED_TOWER')),
            existing_technology=str(row.get('existing_technology', '5G')),
            antenna_count_4g=int(row.get('antenna_count_4g', 4)),
            antenna_height_m=float(row.get('antenna_height_m', 30.0)),
            backhaul_type=str(row.get('backhaul_type', 'FIBER')),
            backhaul_capacity_gbps=float(row.get('backhaul_capacity_gbps', 10.0)),
            power_source_primary=str(row.get('power_source_primary', 'GRID')),
            power_source_backup=str(row.get('power_source_backup', 'BATTERY')),
            battery_capacity_hours=float(row.get('battery_capacity_hours', 8.0)),
            solar_panel_capacity_kw=float(row.get('solar_panel_capacity_kw', 10.0)),
            generator_capacity_kva=float(row.get('generator_capacity_kva', 15.0)),
            site_accessibility=str(row.get('site_accessibility', 'Easy')),
            monthly_lease_cost_inr=float(row.get('monthly_lease_cost_inr', 45000.0)),
            installation_year=int(row.get('installation_year', 2020)),
            last_upgrade_date=str(row.get('last_upgrade_date', '2024-01-01')),
            planned_5g_ready=bool(row.get('planned_5g_ready', True)),
            fiber_connectivity=bool(row.get('fiber_connectivity', True)),
            space_for_new_antennas=bool(row.get('space_for_new_antennas', True)),
            structural_capacity_5g=bool(row.get('structural_capacity_5g', True)),
            power_capacity_5g=bool(row.get('power_capacity_5g', True)),
            health_score=round(100.0 - (fail_prob * 60.0), 1),
            failure_probability=round(fail_prob, 3),
            failure_risk_level=fail_risk,
            status=status
        )
        db.add(tower_obj)
        
        # Create Key Components
        equipment_types = ['BATTERY', 'DG', 'AIR_CONDITIONER', 'BTS', 'ANTENNA']
        for eq_type in equipment_types:
            eq_id = f"EQ-{t_id}-{eq_type}"
            eq_obj = models.Equipment(
                asset_id=eq_id,
                tower_id=t_id,
                asset_type=eq_type,
                manufacturer="TeleVendor Inc",
                model=f"Mod-{eq_type}-v4",
                installation_date="2021-06-15",
                health_score=round(max(40.0, 100.0 - np.random.uniform(5, 45)), 1),
                status="OPERATIONAL" if fail_prob < 0.5 else "DEGRADED",
                last_maintenance="2025-11-10",
                next_maintenance="2026-09-15",
                failure_probability=round(fail_prob, 3)
            )
            db.add(eq_obj)
            
        # Create Land Parcel
        parcel_obj = models.LandParcel(
            parcel_id=f"PARCEL-{city[:3].upper()}-{1000+idx}",
            city=city,
            region=region,
            latitude=lat + np.random.uniform(-0.002, 0.002),
            longitude=lon + np.random.uniform(-0.002, 0.002),
            area_sqm=round(float(np.random.uniform(400, 2500)), 1),
            ownership_type=ownership,
            government_department="Department of Telecommunications / Municipal Corp" if ownership in ['GOVERNMENT', 'MUNICIPAL', 'PSU'] else None,
            land_use="Commercial / Mixed Utility",
            zoning="Industrial / Telecom Utility",
            lease_status="AVAILABLE" if ownership == 'GOVERNMENT' else "PENDING",
            access_road=True,
            electricity_available=True,
            fiber_available=True,
            flood_risk="LOW",
            site_acquisition_score=round(np.random.uniform(70, 95), 1),
            land_feasibility_score=round(np.random.uniform(75, 98), 1)
        )
        db.add(parcel_obj)
        
        # Create Work Order if failure risk is high/critical
        if fail_risk in ['P1_CRITICAL', 'P2_HIGH']:
            wo_obj = models.MaintenanceWorkOrder(
                work_order_id=f"WO-2026-{1000+idx}",
                tower_id=t_id,
                priority=fail_risk,
                problem=f"High failure probability ({fail_prob:.1%}) & critical alarms count ({alarms})",
                likely_cause="Battery degradation & voltage fluctuation under peak load",
                recommended_action="Inspect battery bank cell voltage, test cooling AC unit, and replace degraded battery module",
                required_material="12V 200Ah LiFePO4 Battery Module + AC Filter Set",
                required_skill="Senior O&M RF & Power Technician",
                estimated_cost_usd=8500.0,
                estimated_downtime_hours=2.5,
                status="PENDING_APPROVAL"
            )
            db.add(wo_obj)

    db.commit()
    print(f"Successfully seeded DB with {db.query(models.Site).count()} Sites, {db.query(models.Tower).count()} Towers, and {db.query(models.LandParcel).count()} Land Parcels.")
    db.close()

if __name__ == "__main__":
    seed_database()
