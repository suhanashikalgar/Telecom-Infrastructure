from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
from orchestrator import TowerMindAgentOrchestrator

app = FastAPI(
    title="TowerMind LangGraph Agent Orchestration Service",
    description="Multi-agent query routing service coordinating 9 specialized agents for telecom tower planning, maintenance, energy, spectrum, and RAG.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

orchestrator = TowerMindAgentOrchestrator()

class QueryRequest(BaseModel):
    query: str
    region: str = "Maharashtra"
    budgetCr: float = 8.0

@app.get("/")
def read_root():
    return {
        "service": "TowerMind LangGraph Agent Engine",
        "status": "ONLINE",
        "agents": orchestrator.agents
    }

@app.post("/api/v1/agents/query")
def process_agent_query(req: QueryRequest):
    return orchestrator.process_user_query(query=req.query, region=req.region, budget_cr=req.budgetCr)

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
