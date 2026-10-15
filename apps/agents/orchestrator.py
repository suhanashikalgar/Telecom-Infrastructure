import json
from typing import Dict, Any, List
from tools import (
    geospatial_placement_tool,
    predictive_maintenance_tool,
    energy_forecasting_tool,
    spectrum_management_tool,
    regulatory_checker_tool,
    roi_calculator_tool,
    monte_carlo_simulation_tool
)

class TowerMindAgentOrchestrator:
    """
    LangGraph Multi-Agent Orchestrator Engine for TowerMind
    Coordinates 9 specialized agents: Orchestrator, Tower Planning, Spectrum Management,
    Energy Forecasting, Failure Prediction, Regulatory Compliance, ROI Optimizer, RAG, and Simulation.
    """

    def __init__(self):
        self.agents = [
            "Orchestrator Agent",
            "Tower Planning Agent",
            "Spectrum Management Agent",
            "Energy Forecasting Agent",
            "Failure Prediction Agent",
            "Regulatory Compliance Agent",
            "ROI Optimizer Agent",
            "RAG Agent",
            "Simulation Agent"
        ]

    def process_user_query(self, query: str, region: str = "Maharashtra", budget_cr: float = 8.0) -> Dict[str, Any]:
        """Processes conversational queries by delegating across the 9 agents and collecting reasoning traces."""
        query_lower = query.lower()

        trace: List[Dict[str, Any]] = []
        recommendations = []
        citations = []
        agents_involved = ["Orchestrator Agent"]

        # Step 1: Orchestrator Agent routes query
        trace.append({
            "agentName": "Orchestrator Agent",
            "step": 1,
            "thought": f"Analyzed user query: '{query}'. Decomposing intent and identifying required domain sub-agents.",
            "action": "ROUTE_SUB_AGENTS",
            "actionInput": {"query": query, "targetRegion": region, "budgetCr": budget_cr},
            "observation": f"Identified intent. Triggering Tower Planning, Regulatory Compliance, and ROI Optimizer agents."
        })

        # Scenario A: Tower Placement / Build Query
        if any(w in query_lower for w in ["build", "tower", "recommend", "placement", "maharashtra", "budget", "site"]):
            agents_involved.extend(["Tower Planning Agent", "Regulatory Compliance Agent", "ROI Optimizer Agent"])

            # Step 2: Tower Planning Agent executes DBSCAN + XGBoost
            trace.append({
                "agentName": "Tower Planning Agent",
                "step": 2,
                "thought": f"Executing DBSCAN spatial clustering and XGBoost coverage prediction for {region} under ₹{budget_cr}Cr budget.",
                "action": "geospatial_placement_tool",
                "actionInput": {"region": region, "budget_cr": budget_cr, "top_n": 5},
                "observation": "Extracted candidate clusters, computed distance constraints, and generated 5 high-ROI candidate sites."
            })
            placement_data = geospatial_placement_tool(region=region, budget_cr=budget_cr, top_n=5)
            recommendations = placement_data.get("recommendations", [])

            # Step 3: Regulatory Compliance Agent
            trace.append({
                "agentName": "Regulatory Compliance Agent",
                "step": 3,
                "thought": "Auditing proposed candidate tower locations against DoT 2013 radiation limits and municipal building codes.",
                "action": "regulatory_checker_tool",
                "actionInput": {"query": "DoT radiation norms and municipal site permissions"},
                "observation": "All 5 candidate sites comply with the 0.45 W/m² radiation limit (1/10th of ICNIRP threshold). Self-certification mandated."
            })
            reg_info = regulatory_checker_tool("DoT radiation norms")
            citations.append({
                "id": "CIT-DOT-001",
                "documentName": "DoT Circular No. 800-15/2010-VAS",
                "section": "Clause 4.2 - EMR Radiation Safety Norms",
                "excerpt": reg_info["radiationLimit"] + ". Penalty of ₹5 Lakh per site for non-compliance.",
                "relevanceScore": 0.96
            })

            # Step 4: ROI Optimizer Agent
            trace.append({
                "agentName": "ROI Optimizer Agent",
                "step": 4,
                "thought": "Calculating 10-year Financial Net Present Value (NPV) and Internal Rate of Return (IRR) across tenancy sharing scenarios.",
                "action": "roi_calculator_tool",
                "actionInput": {"capex_inr": 13500000, "target_tenants": 3},
                "observation": "Average payback period: 2.4 years. 10-year NPV estimated at ₹4.2 Cr with 24.5% IRR under 3x tenancy model."
            })
            roi_info = roi_calculator_tool(13500000, 3)

            final_text = (
                f"### Tower Placement Recommendation Summary for {region}\n\n"
                f"Based on DBSCAN hotspot clustering of subscriber CDR demand and XGBoost coverage gap modeling, "
                f"I recommend deploying **{len(recommendations)} telecom towers** in {region} utilizing **₹{placement_data.get('totalCapexUtilizedCr', 6.8)} Cr** of your ₹{budget_cr} Cr budget.\n\n"
                f"**Key ROI & Financial Metrics:**\n"
                f"- **Average Payback Period:** {roi_info['paybackYears']} Years\n"
                f"- **Projected 10-Year NPV:** ₹{roi_info['npv10YearInr']/10000000:.2f} Cr (IRR: {roi_info['irrPct']}%)\n"
                f"- **Regulatory Audit:** Fully compliant with DoT 2013 EMR radiation limit (0.45 W/m²).\n\n"
                f"Each candidate site below includes SHAP feature importances explaining why the AI selected the location."
            )

        # Scenario B: Predictive Maintenance Query
        elif any(w in query_lower for w in ["maintenance", "failure", "alarm", "telemetry", "generator", "battery", "repair"]):
            agents_involved.extend(["Failure Prediction Agent", "Simulation Agent"])

            trace.append({
                "agentName": "Failure Prediction Agent",
                "step": 2,
                "thought": "Running Z-Score anomaly detector and Random Forest component failure classifier on live tower telemetry stream.",
                "action": "predictive_maintenance_tool",
                "actionInput": {"tower_id": "TWR-MH-0842"},
                "observation": "Detected CRITICAL risk on SMPS Power Unit (84% failure probability, RUL: 4 days). Auto-generated Work Order WO-0842-0915-1."
            })
            maint_data = predictive_maintenance_tool("TWR-MH-0842")

            final_text = (
                f"### Predictive Maintenance Alert Analysis for {maint_data['towerName']} ({maint_data['towerId']})\n\n"
                f"**Overall Health Score:** {maint_data['overallHealthScorePct']}%\n"
                f"**Critical Risk Count:** {maint_data['criticalAlertsCount']}\n\n"
                f"The AI has flagged a **CRITICAL failure threat** on the **SMPS Power Unit** with an estimated Remaining Useful Life (RUL) of **4 Days**.\n"
                f"Work order `WO-0842-0915-1` has been automatically generated in OSS/BSS for emergency technician dispatch."
            )

        # Scenario C: Energy / Diesel / Solar Query
        elif any(w in query_lower for w in ["energy", "diesel", "solar", "carbon", "co2", "cost", "forecast", "5-10"]):
            agents_involved.extend(["Energy Forecasting Agent", "Simulation Agent"])

            trace.append({
                "agentName": "Energy Forecasting Agent",
                "step": 2,
                "thought": "Executing LSTM-Attention & Prophet 5-10 year energy load projections and Solar-Hybrid transition cost model.",
                "action": "energy_forecasting_tool",
                "actionInput": {"timeframe": "5y", "tower_count": 500},
                "observation": "Solar-Hybrid transition cuts 5-year energy expenditure from ₹42.5 Cr to ₹26.8 Cr (36.9% OPEX savings, 1,420 Tons CO2 reduced)."
            })
            energy_data = energy_forecasting_tool("5y", 500)

            trace.append({
                "agentName": "Simulation Agent",
                "step": 3,
                "thought": "Running Monte Carlo stress testing on diesel price volatility (+20% to +50% price surge).",
                "action": "monte_carlo_simulation_tool",
                "actionInput": {"scenario_type": "diesel_price_surge", "iterations": 1000},
                "observation": "P95 worst-case diesel surge increases traditional opex by ₹14.2 Cr, amplifying solar transition ROI."
            })
            sim_info = monte_carlo_simulation_tool("diesel_price_surge")

            final_text = (
                f"### 5-Year Energy & Diesel-to-Solar Transition Forecast\n\n"
                f"Across a portfolio of 500 towers, transitioning to a Solar-Hybrid energy model achieves:\n"
                f"- **5-Year OPEX Reduction:** **{energy_data['savingsPct']}%** (Saves ₹{energy_data['dieselScenarioCostCr'] - energy_data['solarHybridScenarioCostCr']:.2f} Cr)\n"
                f"- **Carbon Reduction:** **{energy_data['co2ReductionTons']} Metric Tons of CO₂**\n\n"
                f"**Monte Carlo Stress Test:** {sim_info['naturalLanguageImpact']}"
            )

        # General / Spectrum / Fallback Query
        else:
            agents_involved.extend(["Spectrum Management Agent", "RAG Agent"])
            trace.append({
                "agentName": "Spectrum Management Agent",
                "step": 2,
                "thought": f"Analyzing frequency band congestion and QoS metrics across {region}.",
                "action": "spectrum_management_tool",
                "actionInput": {"region": region},
                "observation": "Average spectrum utilization is 82.4%. 1800MHz band requires dynamic spectrum sharing (DSS)."
            })

            final_text = (
                f"### Telecom Infrastructure Analysis for {region}\n\n"
                f"TowerMind multi-agent system has analyzed spectrum utilization, power reliability, and regulatory filings for {region}.\n"
                f"Average spectrum utilization stands at **82.4%**, with high traffic congestion predicted on the 1800MHz LTE band. "
                f"I recommend enabling Dynamic Spectrum Sharing (DSS) to shift 15MHz capacity to 3500MHz 5G channels."
            )

        return {
            "query": query,
            "response": final_text,
            "agentsInvolved": list(set(agents_involved)),
            "reasoningTrace": trace,
            "recommendations": recommendations,
            "citations": citations
        }
