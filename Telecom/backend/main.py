import os
import pandas as pd
from fastapi import FastAPI, Depends, HTTPException, Query, Body
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from backend.database.db import get_db, Base, engine
from backend.database import models
from backend.services.site_service import SiteFeasibilityService
from backend.services.maintenance_service import PrescriptiveMaintenanceService
from backend.services.cost_service import FinancialCostService
from models.failure.failure_model import FailurePredictionModel
from models.clustering import run_dbscan_clustering
from models.forecasting import train_traffic_forecast_model
from agents.orchestrator import MasterAgentOrchestrator
from digital_twin.network_state import DigitalTwinNetworkState
from digital_twin.simulator import DigitalTwinSimulator

# Initialize DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI-Native Telecom Infrastructure Intelligence API",
    description="Enterprise REST APIs for Network Planning, Site Feasibility, Failure Prediction, Prescriptive Maintenance, Digital Twin Simulation, and Agentic AI",
    version="4.5.0-ENTERPRISE"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Services
site_service = SiteFeasibilityService()
maint_service = PrescriptiveMaintenanceService()
cost_service = FinancialCostService()
failure_model = FailurePredictionModel()

@app.get("/")
def root():
    return {
        "platform": "AI-Native Telecom Infrastructure Intelligence & Autonomous Decision Support Platform",
        "version": "4.5.0-ENTERPRISE",
        "status": "ONLINE",
        "data_mode": "REAL"
    }

@app.get("/health")
def health_check():
    return {"status": "HEALTHY", "database": "CONNECTED", "engine": "READY"}

@app.get("/api/v1/towers")
def list_towers(city: str = None, status: str = None, limit: int = 100, db: Session = Depends(get_db)):
    query = db.query(models.Tower)
    if city:
        query = query.join(models.Site).filter(models.Site.city == city)
    if status:
        query = query.filter(models.Tower.status == status)
    towers = query.limit(limit).all()
    return towers

@app.get("/api/v1/towers/{tower_id}")
def get_tower(tower_id: str, db: Session = Depends(get_db)):
    tower = db.query(models.Tower).filter(models.Tower.tower_id == tower_id).first()
    if not tower:
        raise HTTPException(status_code=404, detail="Tower not found")
    return tower

@app.get("/api/v1/towers/{tower_id}/failure-risk")
def get_tower_failure_risk(tower_id: str, db: Session = Depends(get_db)):
    tower = db.query(models.Tower).filter(models.Tower.tower_id == tower_id).first()
    if not tower:
        raise HTTPException(status_code=404, detail="Tower not found")
    
    tower_dict = {
        'tower_id': tower.tower_id,
        'Signal_Strength': -85.0 if tower.status == 'ACTIVE' else -102.0,
        'battery_capacity_hours': tower.battery_capacity_hours,
        'tower_height_m': tower.tower_height_m,
        'monthly_lease_cost_inr': tower.monthly_lease_cost_inr
    }
    
    prediction = failure_model.predict_tower_failure(tower_dict)
    return {
        "tower_id": tower_id,
        "health_score": tower.health_score,
        "status": tower.status,
        "failure_prediction": prediction
    }

@app.get("/api/v1/land/parcels")
def list_land_parcels(city: str = None, ownership: str = None, limit: int = 50, db: Session = Depends(get_db)):
    query = db.query(models.LandParcel)
    if city:
        query = query.filter(models.LandParcel.city == city)
    if ownership:
        query = query.filter(models.LandParcel.ownership_type == ownership.upper())
    return query.limit(limit).all()

@app.post("/api/v1/sites/feasibility")
def calculate_site_feasibility_endpoint(payload: dict = Body(...), db: Session = Depends(get_db)):
    towers = db.query(models.Tower).join(models.Site).all()
    existing_towers_list = []
    for t in towers:
        existing_towers_list.append({
            'tower_id': t.tower_id,
            'latitude': t.site.latitude if t.site else 19.0760,
            'longitude': t.site.longitude if t.site else 72.8777,
            'space_for_new_antennas': t.space_for_new_antennas,
            'structural_capacity_5g': t.structural_capacity_5g,
            'power_capacity_5g': t.power_capacity_5g,
            'planned_5g_ready': t.planned_5g_ready,
            'population_density': t.site.population_density if t.site else 5000
        })
    df_existing = pd.DataFrame(existing_towers_list)
    result = site_service.calculate_site_feasibility(payload, df_existing)
    return result

@app.get("/api/v1/maintenance/work-orders")
def get_work_orders(db: Session = Depends(get_db)):
    return db.query(models.MaintenanceWorkOrder).limit(50).all()

@app.post("/api/v1/agent/query")
def run_agentic_query(payload: dict = Body(...), db: Session = Depends(get_db)):
    query_text = payload.get("query", "Optimize 5G deployment in Mumbai under a $2M budget.")
    
    towers = db.query(models.Tower).join(models.Site).all()
    t_list = []
    for t in towers:
        t_list.append({
            'tower_id': t.tower_id,
            'city': t.site.city if t.site else 'Mumbai',
            'region': t.site.region if t.site else 'Central',
            'latitude': t.site.latitude if t.site else 19.0760,
            'longitude': t.site.longitude if t.site else 72.8777,
            'existing_technology': t.existing_technology,
            'status': t.status,
            'health_score': t.health_score,
            'failure_probability': t.failure_probability,
            'population_density': t.site.population_density if t.site else 5000
        })
    df_towers = pd.DataFrame(t_list)
    
    orchestrator = MasterAgentOrchestrator(db_session=db)
    trace, decision = orchestrator.run_full_agent_pipeline(query_text, df_towers)
    return {
        "query": query_text,
        "execution_trace": trace,
        "decision_report": decision
    }

@app.post("/api/v1/simulation/run")
def run_digital_twin_simulation(payload: dict = Body(...), db: Session = Depends(get_db)):
    scenario_type = payload.get("scenario_type", "DEPLOY_COMPARISON")
    
    towers = db.query(models.Tower).join(models.Site).all()
    t_list = []
    for t in towers:
        t_list.append({
            'tower_id': t.tower_id,
            'city': t.site.city if t.site else 'Mumbai',
            'region': t.site.region if t.site else 'Central',
            'latitude': t.site.latitude if t.site else 19.0760,
            'longitude': t.site.longitude if t.site else 72.8777,
            'existing_technology': t.existing_technology,
            'status': t.status,
            'health_score': t.health_score,
            'failure_probability': t.failure_probability,
            'population_density': t.site.population_density if t.site else 5000
        })
    df_towers = pd.DataFrame(t_list)
    
    twin_state = DigitalTwinNetworkState(df_towers)
    simulator = DigitalTwinSimulator()
    result = simulator.simulate_scenario(twin_state, scenario_type=scenario_type, params=payload.get("params", {}))
    return result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
