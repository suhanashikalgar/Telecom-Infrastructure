# REST API Documentation (FastAPI)

Base URL: `http://localhost:8000/api/v1`

---

## Endpoints Summary

### 1. Tower Inventory & Failure Risk
- `GET /api/v1/towers`
  - Query Params: `city`, `status`, `limit`
  - Returns list of towers.
- `GET /api/v1/towers/{tower_id}`
  - Returns detailed tower asset information.
- `GET /api/v1/towers/{tower_id}/failure-risk`
  - Returns failure probability, risk level (`P1_CRITICAL` to `P4_LOW`), anomaly status, and SHAP risk factors.

### 2. Land Intelligence & Site Feasibility
- `GET /api/v1/land/parcels`
  - Query Params: `city`, `ownership` (`GOVERNMENT`, `PRIVATE`, `PSU`, `MUNICIPAL`)
  - Returns land parcel records and feasibility scores.
- `POST /api/v1/sites/feasibility`
  - Body: Candidate coordinates, target users, coverage gap, land ownership.
  - Returns site feasibility status (`PASS`/`CONDITIONAL`/`FAIL`), dimension scores, and recommended infrastructure strategy.

### 3. Prescriptive Maintenance
- `GET /api/v1/maintenance/work-orders`
  - Returns list of active prescriptive work orders.

### 4. Agentic AI & RAG Queries
- `POST /api/v1/agent/query`
  - Body: `{"query": "Find top 5 sites for 5G towers in Mumbai under $2M budget"}`
  - Executes 13-agent orchestration pipeline and returns step-by-step trace & executive decision report.

### 5. Digital Twin Simulation
- `POST /api/v1/simulation/run`
  - Body: `{"scenario_type": "DEPLOY_COMPARISON"}` or `{"scenario_type": "TRAFFIC_SURGE"}`
  - Returns what-if scenario simulation results.
