# TowerMind 🗼🧠

**TowerMind** is a production-grade, real-time Agentic AI application designed for telecom tower companies (TowerCos) and mobile network operators in India (such as Indus Towers, Bharti Infratel, American Tower Corporation).

It addresses key operational and strategic pain points:
- **₹6,500 Cr/year Diesel Operational Expense**: Optimizes fuel management, battery systems, and 5-10 year renewable transition strategies.
- **Site Selection & ROI Optimization**: Geospatial clustering (DBSCAN) + XGBoost coverage scoring for data-backed tower placement.
- **Predictive Maintenance**: RF classification + LSTM RUL (Remaining Useful Life) estimation + Z-score anomaly detection.
- **Spectrum Management**: Dynamic bandwidth allocation & congestion prediction.
- **Agentic AI Orchestration**: 9 LangGraph agents with reasoning traces, tool calling, and human-in-the-loop approvals.
- **DoT & TRAI Regulatory Compliance**: RAG search over ICRA methodology, Master Service Agreements (MSA), and radiation safety norms.

---

## Workspace Structure

```
TelecomInfra1/
├── apps/
│   ├── web/           # Next.js 14 (App Router) + TailwindCSS + Deck.gl + MapLibre + Recharts + Zustand
│   ├── api/           # NestJS API Gateway + WebSockets + Auth + Async Jobs
│   ├── ml/            # FastAPI ML engine (XGBoost, DBSCAN, PyTorch LSTM, Prophet, SHAP)
│   ├── agents/        # LangGraph Agent Engine (9 Specialized Agents + Custom Tools)
│   └── rag/           # RAG Vector Search & Document Chunking Engine (DoT/TRAI/ICRA)
├── packages/
│   ├── ui/            # Shared React / Radix / Tailwind component library
│   ├── types/         # Shared TypeScript interfaces & schemas
│   └── config/        # Shared ESLint, Tailwind, TS configs
├── infra/             # Docker Compose, K8s manifests, Terraform scripts
└── docs/              # OpenAPI specs & Architecture guides
```

---

## Quick Start

### Prerequisites
- Node.js >= 18
- Python >= 3.10
- Docker & Docker Compose

### Running locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start Python ML backend:
   ```bash
   cd apps/ml
   python main.py
   ```
3. Start API gateway:
   ```bash
   cd apps/api
   npm run dev
   ```
4. Start Next.js web application:
   ```bash
   cd apps/web
   npm run dev
   ```
5. Access the web dashboard at `http://localhost:3000`.

---

## License
Enterprise Proprietary - TowerMind Infrastructure AI
