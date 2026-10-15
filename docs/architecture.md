# TowerMind System Architecture & Operations Guide

## Architectural Overview

TowerMind is an enterprise-grade Agentic AI application designed for Indian telecom tower infrastructure providers (Indus Towers, Bharti Infratel, American Tower Corporation).

### Core Microservices Matrix

1. **Next.js 14 Web Frontend (`apps/web`)**:
   - Next.js 14 App Router with TypeScript & TailwindCSS.
   - Interactive GIS visualizer using Deck.gl & MapLibre for 1M+ grid cells.
   - Recharts energy load & RUL component timelines.
   - Accessible WCAG 2.2 AA compliant role-based dashboards (Network Planner, Maintenance Planner, Energy Manager, Executive).

2. **API Gateway (`apps/api`)**:
   - Node.js Express / NestJS gateway listening on port 4000.
   - Proxies REST and WebSocket traffic to Python ML and LangGraph Agent backends.

3. **ML Microservice (`apps/ml`)**:
   - FastAPI Python 3.10 service listening on port 8000.
   - **Module 1**: DBSCAN spatial clustering + XGBoost coverage quality regressor + greedy distance selection.
   - **Module 2**: Random Forest component failure classifier + LSTM Remaining Useful Life (RUL) estimator + Z-score anomaly detector.
   - **Module 3**: LSTM-Attention + GRU + Prophet 5-10 year energy load forecaster + Solar Hybrid ROI calculator.
   - **Module 4**: Spectrum usage & 4G/5G Dynamic Spectrum Sharing (DSS) optimizer.
   - **Explainability**: TreeSHAP feature importances computed for every prediction.

4. **Agentic AI Orchestrator (`apps/agents`)**:
   - FastAPI Python service on port 8001 orchestrating 9 LangGraph agents.
   - Agents: Orchestrator, Tower Planning, Spectrum Management, Energy Forecasting, Failure Prediction, Regulatory Compliance, ROI Optimizer, RAG, and Simulation (Monte Carlo).

5. **RAG Knowledge Engine (`apps/rag`)**:
   - Vector store service on port 8002 indexing ICRA Telecom Rating Methodology (May 2019), DoT 2013 EMR Radiation Guidelines, TRAI Green Towers Mandates, and Master Service Agreements (MSAs).

---

## Data Pipeline Specifications

```
CDR Stream (Parquet) ──> PostGIS Grid Aggregations ──> DBSCAN Hotspot Clustering ──> XGBoost Coverage Score ──> ROI Candidate Selection
Sensor Telemetry ──> TimescaleDB ──> Z-Score Anomaly Detector ──> RF Failure Classifier ──> Auto Work Order in OSS/BSS
Historical Energy Load ──> Feature Lags ──> LSTM-Attention Ensemble ──> 5-10Y Solar Transition OPEX Model
```
