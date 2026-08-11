import os
import datetime
import pandas as pd
from models.failure.failure_model import FailurePredictionModel

class PrescriptiveMaintenanceService:
    """
    Prescriptive Maintenance Engine.
    Translates failure predictions and anomaly telemetry into prioritized, actionable maintenance work orders.
    Calculates maintenance priority score and evaluates failover capacity absorption by neighboring towers.
    """
    def __init__(self):
        self.failure_model = FailurePredictionModel()

    def calculate_priority_score(self, failure_prob, tower_criticality=1.2, affected_users=5000, traffic_gbps=15.0):
        """
        Calculates maintenance priority score (0 - 100).
        Priority = failure_probability * tower_criticality * user_factor * traffic_factor
        """
        user_factor = min(2.0, max(0.5, affected_users / 3000.0))
        traffic_factor = min(2.0, max(0.5, traffic_gbps / 10.0))
        
        raw_score = failure_prob * 45.0 * tower_criticality * user_factor * traffic_factor
        priority_score = round(min(99.9, max(5.0, raw_score)), 1)
        
        if priority_score >= 80.0 or failure_prob >= 0.75:
            priority_class = "P1_CRITICAL"
        elif priority_score >= 55.0 or failure_prob >= 0.50:
            priority_class = "P2_HIGH"
        elif priority_score >= 30.0:
            priority_class = "P3_MEDIUM"
        else:
            priority_class = "P4_LOW"
            
        return priority_score, priority_class

    def generate_prescriptive_work_order(self, tower_data, telemetry_data=None):
        """
        Generates a complete prescriptive maintenance action plan and work order recommendation.
        
        Returns:
            work_order (dict): Problem, cause, priority, recommended action, required material, cost, downtime, risk reduction.
        """
        t_id = tower_data.get('tower_id', 'TWR-1000')
        users = int(tower_data.get('Users', tower_data.get('population_density', 4500)))
        traffic = float(tower_data.get('Traffic_Gbps', 12.5))
        
        # Predict failure
        prediction = self.failure_model.predict_tower_failure(tower_data, telemetry_data)
        fail_prob = prediction['failure_probability']
        comp = prediction['likely_component']
        
        p_score, p_class = self.calculate_priority_score(fail_prob, affected_users=users, traffic_gbps=traffic)
        
        # Prescriptive action library
        if 'BATTERY' in comp:
            problem = "Battery Bank Cell Degradation & Backup Runtime Deficit"
            cause = "Repeated deep discharge cycles & thermal overheating"
            action = "Perform battery bank impedance test; replace degraded LiFePO4 cells"
            material = "12V 200Ah LiFePO4 Battery Module (Qty: 2)"
            skill = "Power System & Battery Technician"
            cost = 8500.0
            downtime = 2.0
        elif 'GENERATOR' in comp:
            problem = "Diesel Generator Fuel System & Starter Motor Anomaly"
            cause = "High DG runtime during extended grid blackout"
            action = "Overhaul DG engine, replace fuel injectors & oil filter"
            material = "DG Maintenance Service Kit v4"
            skill = "Generator Mechanical Specialist"
            cost = 4500.0
            downtime = 3.5
        elif 'ANTENNA' in comp:
            problem = "Antenna Azimuth Misalignment & High Transmit Reflection (VSWR)"
            cause = "Wind load vibration & structural bracket loosening"
            action = "Re-align sector antenna azimuth angle; tighten structural mounting"
            material = "Heavy-Duty Tower Mounting Clamp Set"
            skill = "Rigging & RF Antenna Specialist"
            cost = 3200.0
            downtime = 1.5
        else:
            problem = "HVAC Air Conditioner Compressor Overheating"
            cause = "Air filter clogging & coolant fluid pressure drop"
            action = "Clean condenser coils, recharge R410A refrigerant, replace air filter"
            material = "R410A Refrigerant + Heavy Filter Pack"
            skill = "HVAC Cooling Engineer"
            cost = 2400.0
            downtime = 1.0

        return {
            "work_order_id": f"WO-PRESCRIP-{t_id}",
            "tower_id": t_id,
            "failure_probability": fail_prob,
            "priority": p_class,
            "priority_score": p_score,
            "likely_component": comp,
            "problem": problem,
            "likely_cause": cause,
            "recommended_action": action,
            "required_material": material,
            "required_skill": skill,
            "estimated_cost_usd": cost,
            "estimated_downtime_hours": downtime,
            "affected_users": users,
            "expected_risk_reduction_pct": round(fail_prob * 75.0, 1),
            "risk_factors": prediction['risk_factors']
        }
