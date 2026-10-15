import numpy as np

class SpectrumManagementEngine:
    """
    Module 4: Spectrum Management & Dynamic Bandwidth Optimizer
    Analyzes frequency band utilization, predicts cell congestion, and recommends 
    carrier aggregation and dynamic spectrum sharing (DSS) strategies.
    """

    BANDS = ['700MHz', '900MHz', '1800MHz', '2300MHz', '3500MHz (5G)']

    def optimize_spectrum(self, region: str = 'Maharashtra'):
        """Analyzes spectrum usage across bands and provides dynamic allocation recommendations."""
        np.random.seed(hash(region) % 10000)

        allocations = []
        for band in self.BANDS:
            total_mhz = 100 if '5G' in band else 20 if band == '700MHz' else 40
            utilization_pct = float(np.random.uniform(55, 96))
            utilized_mhz = round((utilization_pct / 100.0) * total_mhz, 1)

            congestion_prob = round(float(min(0.99, max(0.05, (utilization_pct - 60.0) / 40.0))), 2)

            if congestion_prob > 0.75:
                action = f"Dynamic Bandwidth Reallocation: Shift 10MHz traffic from {band} to 3500MHz via Carrier Aggregation."
                qos_gain = 28.5
            elif congestion_prob > 0.50:
                action = f"Enable 4G/5G Dynamic Spectrum Sharing (DSS) on {band} during peak hours."
                qos_gain = 16.0
            else:
                action = f"Optimal utilization on {band}. Maintain current power allocation."
                qos_gain = 5.0

            allocations.append({
                "region": region,
                "frequencyBand": band,
                "totalSpectrumMHz": total_mhz,
                "utilizedSpectrumMHz": utilized_mhz,
                "congestionProbability": congestion_prob,
                "recommendedAction": action,
                "qosGainPct": qos_gain
            })

        return {
            "region": region,
            "avgSpectrumUtilizationPct": round(float(np.mean([a['utilizedSpectrumMHz'] / a['totalSpectrumMHz'] for a in allocations])) * 100, 1),
            "allocations": allocations
        }
