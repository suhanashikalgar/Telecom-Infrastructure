import numpy as np
import pandas as pd
from optimization.infrastructure_optimizer import InfrastructureOptimizer

class SiteFeasibilityService:
    """
    Site Feasibility & Land Intelligence Engine.
    Evaluates land parcels, ownership types, zoning, environmental risk, power/fiber accessibility,
    and calculates site feasibility scores.
    """
    def __init__(self):
        self.infra_optimizer = InfrastructureOptimizer()

    def evaluate_land_ownership(self, ownership_type, land_use="Commercial"):
        """Evaluates land ownership type and acquisition feasibility."""
        ownership = str(ownership_type).upper()
        
        if 'GOVT' in ownership or 'GOVERNMENT' in ownership:
            o_type = "GOVERNMENT"
            acq_score = 88.0
            complexity = "MODERATE (Requires Municipal Clearance & DoT NoC)"
            dept = "Department of Telecommunications / Municipal Development Authority"
        elif 'PRIVATE' in ownership:
            o_type = "PRIVATE"
            acq_score = 72.0
            complexity = "VARIABLE (Requires Landowner Lease Agreement & Commercial Terms)"
            dept = "Private Landowner / Commercial Property Management"
        elif 'PSU' in ownership:
            o_type = "PSU"
            acq_score = 82.0
            complexity = "MODERATE-HIGH (Requires Public Sector Board Approval)"
            dept = "Public Sector Undertaking Infrastructure Board"
        elif 'MUNICIPAL' in ownership:
            o_type = "MUNICIPAL"
            acq_score = 90.0
            complexity = "LOW-MODERATE (Standard Utility Pole / Rooftop Clearance)"
            dept = "City Municipal Corporation"
        else:
            o_type = "UNKNOWN"
            acq_score = 50.0
            complexity = "HIGH (Unverified Cadastral Land Title)"
            dept = "Unknown Land Registry"

        return {
            "ownership_type": o_type,
            "acquisition_feasibility_score": acq_score,
            "approval_complexity": complexity,
            "responsible_department": dept
        }

    def calculate_site_feasibility(self, candidate_data, existing_towers_df=None):
        """
        Evaluates overall Site Feasibility across Network, Land, Technical, Environment, Regulatory, and Financial dimensions.
        
        Returns:
            feasibility_result (dict): Status (PASS/CONDITIONAL/FAIL), dimension scores, infrastructure choice, and action plan.
        """
        lat = float(candidate_data.get('latitude', 19.0760))
        lon = float(candidate_data.get('longitude', 72.8777))
        target_users = int(candidate_data.get('target_users', 4500))
        coverage_gap = float(candidate_data.get('coverage_gap_pct', 25.0))
        ownership = str(candidate_data.get('ownership_type', 'GOVERNMENT'))
        
        power_avail = bool(candidate_data.get('electricity_available', True))
        fiber_avail = bool(candidate_data.get('fiber_available', True))
        flood_risk = str(candidate_data.get('flood_risk', 'LOW')).upper()
        
        # 1. Land Ownership Intelligence
        land_info = self.evaluate_land_ownership(ownership)
        
        # 2. Infrastructure Type Strategy (Do Not Always Build a New Tower)
        if existing_towers_df is None:
            existing_towers_df = pd.DataFrame()
            
        infra_strategy = self.infra_optimizer.evaluate_infrastructure_strategy(
            lat, lon, target_users, coverage_gap, existing_towers_df
        )
        
        # 3. Calculate Dimension Scores (0 - 100)
        network_score = min(100.0, max(40.0, (target_users / 100.0) * 1.2 + coverage_gap * 1.5))
        land_score = land_info['acquisition_feasibility_score']
        technical_score = (35.0 if power_avail else 10.0) + (35.0 if fiber_avail else 10.0) + 25.0
        environment_score = 95.0 if flood_risk == 'LOW' else (65.0 if flood_risk == 'MEDIUM' else 35.0)
        regulatory_score = 85.0 if land_info['ownership_type'] in ['GOVERNMENT', 'MUNICIPAL'] else 70.0
        financial_score = min(98.0, max(50.0, 95.0 - (infra_strategy['estimated_capex_usd'] / 10000.0)))
        
        # Weighted Overall Feasibility Score
        overall_score = round(
            (network_score * 0.25) +
            (land_score * 0.20) +
            (technical_score * 0.20) +
            (environment_score * 0.10) +
            (regulatory_score * 0.10) +
            (financial_score * 0.15),
            1
        )
        
        # Determine Feasibility Status
        if overall_score >= 78.0 and environment_score > 40.0:
            status = "PASS"
        elif overall_score >= 60.0:
            status = "CONDITIONAL"
        else:
            status = "FAIL"

        return {
            "site_feasibility": status,
            "overall_score": overall_score,
            "dimension_scores": {
                "network_score": round(network_score, 1),
                "land_score": round(land_score, 1),
                "technical_score": round(technical_score, 1),
                "environment_score": round(environment_score, 1),
                "regulatory_score": round(regulatory_score, 1),
                "financial_score": round(financial_score, 1)
            },
            "land_intelligence": land_info,
            "infrastructure_strategy": infra_strategy
        }
