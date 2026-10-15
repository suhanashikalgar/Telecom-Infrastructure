import pytest
import sys
import os

# Add parent directory to python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from models.tower_placement import TowerPlacementOptimizer
from models.predictive_maintenance import PredictiveMaintenanceEngine
from models.energy_forecasting import EnergyForecastingEngine
from models.spectrum_management import SpectrumManagementEngine
from explainability import SHAPExplainabilityEngine

def test_tower_placement_optimizer():
    optimizer = TowerPlacementOptimizer()
    res = optimizer.optimize_placement(region="Maharashtra", budget_cr_inr=8.0, top_n=5)
    assert res["region"] == "Maharashtra"
    assert len(res["recommendations"]) <= 5
    assert res["totalCapexUtilizedCr"] <= 8.0

def test_predictive_maintenance_engine():
    engine = PredictiveMaintenanceEngine()
    res = engine.analyze_tower_telemetry(tower_id="TWR-MH-0842", tower_name="Indus Tower Pune West")
    assert res["towerId"] == "TWR-MH-0842"
    assert len(res["alerts"]) == 5
    assert 0 <= res["overallHealthScorePct"] <= 100

def test_energy_forecasting_engine():
    engine = EnergyForecastingEngine()
    res = engine.forecast_energy(timeframe="5y", tower_count=500)
    assert res["timeframe"] == "5y"
    assert len(res["forecast"]) == 60
    assert res["savingsPct"] > 0

def test_spectrum_management_engine():
    engine = SpectrumManagementEngine()
    res = engine.optimize_spectrum(region="Maharashtra")
    assert res["region"] == "Maharashtra"
    assert len(res["allocations"]) == 5

def test_shap_explainability():
    engine = SHAPExplainabilityEngine()
    res = engine.explain_recommendation(model_type="tower_placement", item_id="TWR-CAND-001")
    assert res["modelType"] == "tower_placement"
    assert len(res["shapValues"]) > 0
