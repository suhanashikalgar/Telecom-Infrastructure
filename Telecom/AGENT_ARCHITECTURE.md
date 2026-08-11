# Autonomous Multi-Agent Architecture Specification

---

## 1. Overview

The platform uses a **13-Agent Autonomous Suite** orchestrated by a master coordinator. Each agent is responsible for a specific domain of telecom planning, executing deterministic tools rather than inventing numerical predictions.

```
USER PROMPT
    ↓
1. PLANNING AGENT (Parses intent)
    ↓
2. COVERAGE AGENT (Analyzes signal deficit & RSRP maps)
    ↓
3. CAPACITY AGENT (Forecasts bandwidth demand)
    ↓
4. LAND AGENT (Evaluates cadastral ownership: Govt/Private/PSU)
    ↓
5. SITE ANALYSIS AGENT (Enforces Upgrade vs Share vs Small Cell vs Greenfield)
    ↓
6. REGULATORY AGENT (Queries 3GPP & municipal clearance via RAG)
    ↓
7. COST AGENT (Computes CAPEX, OPEX & ROI)
    ↓
8. FAILURE AGENT (Predicts component failure & anomaly risk)
    ↓
9. MAINTENANCE AGENT (Generates P1-P4 prescriptive work orders)
    ↓
10. ENERGY AGENT (Optimizes solar hybrid power & DG reduction)
    ↓
11. SIMULATION AGENT (Simulates Digital Twin what-if scenarios)
    ↓
12. DECISION AGENT (Synthesizes final strategy proposal)
    ↓
13. VALIDATION AGENT (Enforces Human-in-the-Loop approval gate & audit logging)
```

---

## 2. Agent Inventory & Responsibilities

| Agent Name | Primary Responsibility | Executed Tool |
|---|---|---|
| **Planning Agent** | Intent parsing & prompt decomposition | `parse_strategic_intent()` |
| **Coverage Agent** | Spatial coverage gap calculation | `calculate_coverage_gap()` |
| **Capacity Agent** | Bandwidth demand forecasting | `forecast_bandwidth_demand()` |
| **Land Agent** | Cadastral land parcel ownership assessment | `evaluate_land_cadastral()` |
| **Site Analysis Agent** | Site feasibility & strategy selection | `evaluate_infrastructure_strategy()` |
| **Regulatory Agent** | Standards retrieval & clearance checking | `query_telecom_rag_knowledge()` |
| **Cost Agent** | CAPEX, OPEX, and ROI computation | `compute_financial_model()` |
| **Failure Agent** | Hardware failure probability prediction | `predict_component_failures()` |
| **Maintenance Agent** | Prescriptive work order creation | `create_work_order()` |
| **Energy Agent** | Renewable hybrid power optimization | `optimize_energy_consumption()` |
| **Simulation Agent** | What-if scenario stress testing | `run_digital_twin_simulation()` |
| **Decision Agent** | Synthesis of final infrastructure proposal | `synthesize_final_decision()` |
| **Validation Agent** | Governance enforcement & audit logging | `enforce_human_approval_gate()` |

---

## 3. Human-in-the-Loop Governance Protocol

The LLM and sub-agents do **NOT** independently approve capital allocation, legal land acquisition, or construction permits. Every decision workflow ends at the **Human-in-the-Loop Approval Gate** (`APPROVE`, `REJECT`, `MODIFY`), recording the user's decision, role, timestamp, and rationale in immutable audit logs.
