import numpy as np
from sklearn.ensemble import RandomForestClassifier
from datetime import datetime, timedelta

class PredictiveMaintenanceEngine:
    """
    Module 2: Predictive Maintenance Engine
    Analyzes sensor telemetry streams, calculates Z-score anomaly metrics, 
    classifies component failure risk using Random Forest, estimates Remaining Useful Life (RUL),
    and generates automated work orders.
    """

    COMPONENTS = [
        'Diesel Generator',
        'Battery Bank',
        'SMPS Power Unit',
        'HVAC Air Conditioner',
        'Antenna Array'
    ]

    def __init__(self):
        self.rf_classifier = RandomForestClassifier(n_estimators=100, random_state=42)
        self._train_mock_rf()

    def _train_mock_rf(self):
        # Synthetic telemetry dataset: [temp_c, voltage_v, vibration_hz, hours_run, maintenance_age_days]
        np.random.seed(42)
        X = np.random.normal(loc=[45, 230, 15, 1200, 90], scale=[10, 15, 5, 400, 30], size=(500, 5))
        # Failure labels: 0=Healthy, 1=Minor Wear, 2=Critical Failure Risk
        y = np.where(X[:, 0] > 60, 2, np.where(X[:, 1] < 200, 1, 0))
        self.rf_classifier.fit(X, y)

    def analyze_tower_telemetry(self, tower_id: str = "TWR-MH-0842", tower_name: str = "Indus Tower Pune West"):
        """Generates failure probabilities, RUL estimates, and priority alerts for tower components."""
        np.random.seed(hash(tower_id) % 10000)

        alerts = []
        now = datetime.now()

        for idx, comp in enumerate(self.COMPONENTS):
            temp_c = float(np.random.normal(52 + idx * 4, 8))
            voltage_v = float(np.random.normal(220 - idx * 3, 12))
            vibration_hz = float(np.random.normal(12 + idx * 2, 4))
            hours_run = float(np.random.uniform(800, 4500))
            age_days = float(np.random.uniform(30, 360))

            telemetry_vector = np.array([[temp_c, voltage_v, vibration_hz, hours_run, age_days]])
            risk_probs = self.rf_classifier.predict_proba(telemetry_vector)[0]
            failure_prob = float(min(0.98, max(0.02, risk_probs[2] if len(risk_probs) > 2 else risk_probs[-1] + np.random.uniform(0.1, 0.4))))

            # Z-Score Anomaly score calculation
            z_temp = abs((temp_c - 45.0) / 10.0)
            z_volt = abs((voltage_v - 230.0) / 15.0)
            z_vib = abs((vibration_hz - 15.0) / 5.0)
            anomaly_score = round(float((z_temp + z_volt + z_vib) / 3.0), 2)

            # RUL prediction (Remaining Useful Life in Days)
            # RUL decreases with failure probability and anomaly score
            rul_days = int(max(2, round(120.0 * (1.0 - failure_prob) - (anomaly_score * 5.0))))

            # Severity determination
            if failure_prob > 0.70 or rul_days < 7:
                severity = "CRITICAL"
                action = f"Emergency Dispatch: Replace {comp} filter/modules immediately."
            elif failure_prob > 0.40 or rul_days < 21:
                severity = "HIGH"
                action = f"Scheduled Maintenance: Calibrate & service {comp} within 7 days."
            elif failure_prob > 0.20:
                severity = "MEDIUM"
                action = f"Routine Inspection: Monitor temperature and voltage trends for {comp}."
            else:
                severity = "LOW"
                action = f"Normal Operation: Next routine check scheduled in 60 days."

            work_order_id = f"WO-{tower_id[-4:]}-{now.strftime('%m%d')}-{idx+1}" if severity in ["CRITICAL", "HIGH"] else None

            alerts.append({
                "id": f"ALT-{tower_id[-4:]}-{idx+1:02d}",
                "towerId": tower_id,
                "towerName": tower_name,
                "component": comp,
                "failureProbability": round(failure_prob, 3),
                "remainingUsefulLifeDays": rul_days,
                "severity": severity,
                "anomalyScore": anomaly_score,
                "recommendedAction": action,
                "estimatedRepairCostInr": int(np.random.choice([15000, 45000, 120000, 250000])),
                "workOrderId": work_order_id,
                "createdAt": now.isoformat()
            })

        # Sort alerts by severity & failure probability
        alerts.sort(key=lambda x: x['failureProbability'], reverse=True)
        return {
            "towerId": tower_id,
            "towerName": tower_name,
            "overallHealthScorePct": round((1.0 - np.mean([a['failureProbability'] for a in alerts])) * 100, 1),
            "criticalAlertsCount": sum(1 for a in alerts if a['severity'] == 'CRITICAL'),
            "alerts": alerts
        }
