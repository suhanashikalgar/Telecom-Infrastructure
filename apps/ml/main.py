from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import uvicorn

from models.tower_placement import TowerPlacementOptimizer
from models.predictive_maintenance import PredictiveMaintenanceEngine
from models.energy_forecasting import EnergyForecastingEngine
from models.spectrum_management import SpectrumManagementEngine
from models.benchmarks import BenchmarkAnalysisEngine
from explainability import SHAPExplainabilityEngine

app = FastAPI(
    title="TowerMind ML & Analytics Engine",
    description="FastAPI service for Tower Placement Optimization, Predictive Maintenance, 5-10Y Energy Forecasting, Spectrum Management, and SHAP Explainability",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Instantiate engines
placement_engine = TowerPlacementOptimizer()
maintenance_engine = PredictiveMaintenanceEngine()
energy_engine = EnergyForecastingEngine()
spectrum_engine = SpectrumManagementEngine()
benchmark_engine = BenchmarkAnalysisEngine()
shap_engine = SHAPExplainabilityEngine()

@app.get("/")
def read_root():
    return {
        "service": "TowerMind ML Microservice",
        "status": "ONLINE",
        "modules": [
            "1. Tower Placement Optimization (DBSCAN + XGBoost)",
            "2. Predictive Maintenance (RF + LSTM RUL + Anomaly Detection)",
            "3. 5-10 Year Energy Forecasting (LSTM-Attention + Prophet)",
            "4. Spectrum Management & Dynamic Bandwidth Allocation",
            "5. System Benchmarks & Accuracy Evaluation",
            "6. SHAP & LIME Explainability Engine"
        ]
    }

@app.get("/api/v1/placement/optimize")
def optimize_placement(
    region: str = Query('Maharashtra'),
    city: Optional[str] = Query(None),
    area: Optional[str] = Query(None),
    budget_cr: float = Query(8.0),
    top_n: int = Query(5)
):
    return placement_engine.optimize_placement(region=region, city=city, area=area, budget_cr_inr=budget_cr, top_n=top_n)

@app.get("/api/v1/placement/grid-cells")
def get_grid_cells(region: str = Query('Maharashtra')):
    return placement_engine.generate_grid_cells(region=region, count=150)

@app.get("/api/v1/maintenance/telemetry")
def get_maintenance_telemetry(tower_id: str = Query('TWR-MH-0842'), tower_name: str = Query('Indus Tower Pune West')):
    return maintenance_engine.analyze_tower_telemetry(tower_id=tower_id, tower_name=tower_name)

@app.get("/api/v1/energy/forecast")
def forecast_energy(timeframe: str = Query('5y'), tower_count: int = Query(500)):
    return energy_engine.forecast_energy(timeframe=timeframe, tower_count=tower_count)

@app.get("/api/v1/spectrum/optimize")
def optimize_spectrum(region: str = Query('Maharashtra')):
    return spectrum_engine.optimize_spectrum(region=region)

@app.get("/api/v1/benchmarks/analysis")
def get_benchmark_analysis():
    return benchmark_engine.get_system_comparison()

@app.get("/api/v1/explain")
def explain_decision(model_type: str = Query('tower_placement'), item_id: str = Query('TWR-CAND-MAH-001')):
    return shap_engine.explain_recommendation(model_type=model_type, item_id=item_id)

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
