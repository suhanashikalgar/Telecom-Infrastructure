# TowerMind — Telecom Infrastructure Planning

<p align="center">
  <strong>AI-assisted planning and analytics for telecom tower infrastructure</strong><br/>
  <em>Academic / portfolio project • Active development</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Next.js-14-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white" alt="Docker" />
</p>

TowerMind is a multi-service software prototype for exploring data-driven telecom infrastructure planning. It brings together a web dashboard, an API gateway, Python analytics services, an agent-query service, and a retrieval-oriented knowledge service.

The project focuses on five planning areas:

- **Tower placement:** spatial clustering and candidate-site scoring.
- **Predictive maintenance:** analysis of tower and component telemetry.
- **Energy planning:** energy-demand forecasting and cost-oriented analysis.
- **Spectrum planning:** analysis and optimization workflows for spectrum use.
- **Decision support:** query routing, regulatory knowledge lookup, and explainability-oriented outputs.

> **Project status and scope:** This repository is a developing academic/portfolio prototype, not a production telecom operations platform. Some service responses and example scenarios use synthetic or demonstration data. Do not interpret sample outputs as validated predictions, regulatory advice, live network measurements, or production integrations.

## Architecture

The repository is organized as a monorepo with separate application areas:

```mermaid
flowchart TD
    U[User] --> W[Next.js Web App]
    W --> A[Express API Gateway]
    A --> M[Python ML Service]
    A --> G[Agent Query Service]
    A --> R[RAG / Knowledge Service]
    A --> P[(PostgreSQL + PostGIS)]
    A --> C[(Redis)]
    G --> T[Domain Tools]
    M --> D[Sample Datasets]
```

| Component | Location | Responsibility |
|---|---|---|
| Web application | `apps/web` | Next.js 14, React, TypeScript dashboard and planning screens |
| API gateway | `apps/api` | Express endpoints and HTTP proxying to Python services |
| ML service | `apps/ml` | FastAPI endpoints for tower placement, maintenance, energy, spectrum, benchmarks and explanations |
| Agent service | `apps/agents` | Python query orchestration and domain-tool coordination |
| RAG service | `apps/rag` | Knowledge retrieval API |
| Shared packages | `packages/` | Shared TypeScript types, UI and configuration packages |
| Infrastructure | `infra/`, `docker-compose.yml` | Kubernetes/Terraform examples and local service definitions |
| Documentation | `docs/` | Architecture and API reference material |

### Main API routes

The ML service exposes routes including:

- `GET /api/v1/placement/optimize`
- `GET /api/v1/placement/grid-cells`
- `GET /api/v1/maintenance/telemetry`
- `GET /api/v1/energy/forecast`
- `GET /api/v1/spectrum/optimize`
- `GET /api/v1/benchmarks/analysis`
- `GET /api/v1/explain`

The API gateway also exposes `GET /health`, tower sample data, and proxy routes for ML, agent and RAG services. The agent service accepts `POST /api/v1/agents/query`; the RAG service exposes `GET /api/v1/rag/search`.

## Technology

- **Frontend:** Next.js 14, React 18, TypeScript, Tailwind CSS, Recharts, Zustand.
- **API gateway:** Node.js, Express, TypeScript, Axios.
- **ML / analytics:** Python, FastAPI, NumPy, Pandas, scikit-learn, XGBoost, SHAP.
- **Data / infrastructure:** PostgreSQL with PostGIS image, Redis, Docker Compose, Kubernetes manifests, Terraform.
- **Testing:** Python test modules are present under `apps/ml/tests`.

## Repository layout

```text
.
├── apps/
│   ├── agents/       # Query orchestration and domain tools
│   ├── api/          # Express API gateway
│   ├── ml/           # ML and analytics service
│   ├── rag/          # Retrieval service
│   └── web/          # Next.js frontend
├── docs/             # Architecture and API documentation
├── infra/            # Kubernetes and Terraform examples
├── packages/         # Shared TypeScript packages
├── scripts/          # Dataset processing utilities
├── docker-compose.yml
├── package.json
└── turbo.json
```

## Getting started

### Prerequisites

- Node.js 20 or a compatible version supported by the lockfile
- npm
- Python 3.10+
- Git
- Docker Desktop (optional; review the compose limitations below before using it)

### 1. Clone the repository

```bash
git clone https://github.com/suhanashikalgar/Telecom-Infrastructure.git
cd Telecom-Infrastructure
```

### 2. Install JavaScript workspace dependencies

```bash
npm install
```

Start the JavaScript workspace applications:

```bash
npm run dev
```

The root script delegates development tasks to the configured Turbo workspaces. The web application is configured for port `3000`; the API gateway defaults to port `4000`.

### 3. Start the Python services

Open a separate terminal for each service.

**ML service**

```bash
cd apps/ml
python -m venv .venv
# Windows:
.venv\\Scripts\\activate
# macOS / Linux:
# source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Agent service**

```bash
cd apps/agents
python -m venv .venv
# Activate the environment, then:
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

**RAG service**

```bash
cd apps/rag
python -m venv .venv
# Activate the environment, then:
pip install -r requirements.txt
uvicorn main:app --reload --port 8002
```

The API gateway reads service URLs from environment variables and defaults to localhost ports `8000`, `8001`, and `8002`.

### 4. Open the application

- Web UI: http://localhost:3000
- API health: http://localhost:4000/health
- ML API docs: http://localhost:8000/docs
- Agent API docs: http://localhost:8001/docs
- RAG API docs: http://localhost:8002/docs

Start only the services you need. The frontend and Python services are separate processes; starting the root npm workspace does not start the Python services.

## Configuration and security

- Never commit real API tokens, passwords, or private environment files.
- Use local environment variables for credentials and service URLs.
- Replace development CORS settings, demo credentials, and sample data before any public deployment.
- Review `docker-compose.yml` and the service Dockerfiles before relying on container orchestration. The compose configuration is a development scaffold and may need additional Dockerfiles/configuration to run end-to-end.

## Validation and known limitations

Before treating a result as operational, validate it against real, appropriately licensed telecom data and a documented evaluation protocol.

Current areas to improve:

1. Add reproducible model evaluation with train/validation/test separation and published metrics.
2. Clearly label synthetic/demo data and separate it from real-world observations.
3. Add integration tests across the web, gateway, ML, agent and RAG services.
4. Harden CORS, authentication, authorization, input validation, logging and secrets management.
5. Complete and test Dockerfiles and the Compose workflow.
6. Document model assumptions, feature definitions, failure cases and regulatory source versions.
7. Remove generated build logs and avoid committing duplicate or unnecessarily large datasets.

## Roadmap

- [ ] Reproducible setup and end-to-end local run
- [ ] Unit and integration test coverage
- [ ] Model evaluation reports and baseline comparisons
- [ ] Clear separation of demo fixtures and real input data
- [ ] Secure configuration and deployment hardening
- [ ] Screenshots and a short product walkthrough
- [ ] CI workflow for linting, tests and builds

## Contributing

Issues, suggestions and pull requests are welcome. For substantial changes, please open an issue first to discuss the proposed implementation.

## Author

**Suhana Shikalgar**  
[GitHub](https://github.com/suhanashikalgar) · [LinkedIn](https://www.linkedin.com/in/suhana-shikalgar/)

---

If you use or extend this project, please verify the implementation and data provenance rather than relying solely on the architecture description.
