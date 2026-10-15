from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
from rag_engine import TowerMindRAGEngine

app = FastAPI(
    title="TowerMind RAG Compliance & Knowledge Service",
    description="Vector store retrieval engine indexing TRAI/DoT regulations, ICRA telecom methodology, and Master Service Agreements.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

rag_engine = TowerMindRAGEngine()

@app.get("/")
def read_root():
    return {
        "service": "TowerMind RAG Microservice",
        "status": "ONLINE",
        "indexedDocuments": len(rag_engine.KNOWLEDGE_BASE)
    }

@app.get("/api/v1/rag/search")
def search_documents(q: str = Query('radiation limits DoT'), top_k: int = Query(3)):
    return rag_engine.search(query=q, top_k=top_k)

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8002, reload=True)
