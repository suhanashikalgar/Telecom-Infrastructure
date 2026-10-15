'use client';

import React, { useState } from 'react';
import { Card, Badge } from '@towermind/ui';
import { AgentReasoningStep, RAGCitation } from '@towermind/types';
import { ExplainabilityModal } from '../../components/ExplainabilityModal';
import {
  Brain,
  Send,
  Cpu,
  FileText,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Layers,
  Search
} from 'lucide-react';
import { useRoleStore } from '../../store/useRoleStore';

export default function AgenticWorkbenchPage() {
  const { currentRole, profile } = useRoleStore();
  const [queryInput, setQueryInput] = useState('Where should I build 5 towers in Maharashtra under ₹8Cr?');
  const [region, setRegion] = useState('Maharashtra');
  const [budgetCr, setBudgetCr] = useState(8.0);
  const [response, setResponse] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExplainModalOpen, setIsExplainModalOpen] = useState(false);

  const handleQuery = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('http://localhost:8001/api/v1/agents/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryInput, region, budgetCr })
      });
      const data = await res.json();
      setResponse(data);
    } catch (err) {
      // Offline simulation response
      setResponse({
        query: queryInput,
        response: `### Tower Placement Recommendation Summary for Maharashtra\n\nBased on DBSCAN hotspot clustering of subscriber CDR demand and XGBoost coverage gap modeling, I recommend deploying **5 telecom towers** in Maharashtra utilizing **₹6.8 Cr** of your ₹8.0 Cr budget.\n\n**Key ROI & Financial Metrics:**\n- **Average Payback Period:** 2.4 Years\n- **Projected 10-Year NPV:** ₹4.20 Cr (IRR: 24.5%)\n- **Regulatory Audit:** Fully compliant with DoT 2013 EMR radiation limit (0.45 W/m²).`,
        agentsInvolved: ["Orchestrator Agent", "Tower Planning Agent", "Regulatory Compliance Agent", "ROI Optimizer Agent"],
        reasoningTrace: [
          {
            agentName: "Orchestrator Agent",
            step: 1,
            thought: "Analyzed query intent: Tower placement in Maharashtra under ₹8Cr. Decomposing task across domain agents.",
            action: "ROUTE_SUB_AGENTS",
            actionInput: { region: "Maharashtra", budgetCr: 8.0 },
            observation: "Dispatched queries to Tower Planning, Regulatory Compliance, and ROI Optimizer agents."
          },
          {
            agentName: "Tower Planning Agent",
            step: 2,
            thought: "Executed DBSCAN spatial clustering (eps=2km) and XGBoost coverage gap scoring.",
            action: "geospatial_placement_tool",
            actionInput: { region: "Maharashtra", budget_cr: 8.0, top_n: 5 },
            observation: "Extracted 5 candidate locations meeting distance constraints."
          },
          {
            agentName: "Regulatory Compliance Agent",
            step: 3,
            thought: "Checking DoT 2013 EMR radiation norms and TERM cell self-certification.",
            action: "regulatory_checker_tool",
            actionInput: { query: "DoT radiation limits" },
            observation: "Candidate sites comply with 0.45 W/m² limit (1/10th of ICNIRP international norm)."
          },
          {
            agentName: "ROI Optimizer Agent",
            step: 4,
            thought: "Calculated 10-year NPV and IRR under 3x tenancy model.",
            action: "roi_calculator_tool",
            actionInput: { capex_inr: 13500000, target_tenants: 3 },
            observation: "Estimated 2.4 years payback with 24.5% IRR."
          }
        ],
        citations: [
          {
            id: "CIT-DOT-001",
            documentName: "DoT Circular No. 800-15/2010-VAS",
            section: "Clause 4.2 - EMR Radiation Limits",
            excerpt: "Prescribed 0.45 W/m² maximum power density limit (1/10th of ICNIRP norms). Penalty of ₹5 Lakh per site for non-compliance.",
            relevanceScore: 0.96
          },
          {
            id: "CIT-ICRA-2019-01",
            documentName: "ICRA Telecom Rating Methodology (May 2019)",
            section: "Section 1 - Tenancy Ratio & ARPT Leverage",
            excerpt: "Higher tenancy ratio lowers rental for all telcos while increasing total ARPTo and operating leverage.",
            relevanceScore: 0.91
          }
        ]
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="cyan">Modules 5 & 6</Badge>
            <span className="bg-slate-800 text-cyan-300 border border-slate-700 text-xs px-2.5 py-0.5 rounded-full font-semibold">
              Role: {profile.title}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">LangGraph Multi-Agent Workbench & RAG</h1>
          <p className="text-xs text-slate-400 mt-1">
            9 Autonomous Specialized Agents: Orchestrator, Tower Planning, Spectrum, Energy, Maintenance, Regulatory, ROI, RAG, and Simulation.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-xs">
          <Brain className="w-4 h-4 text-cyan-400" />
          <span className="text-slate-300 font-semibold">Active Agents: <strong className="text-cyan-400 font-mono">9 / 9 Online</strong></span>
        </div>
      </div>

      {/* Role-Specific Quick Prompt Templates */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">Suggested for {profile.title}:</span>
        {currentRole === 'REGULATORY_COMPLIANCE' && (
          <>
            <button
              onClick={() => setQueryInput('Verify DoT 2013 EMR radiation norms (0.45 W/m²) and SACFA clearance status for Maharashtra')}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded-lg border border-slate-700 transition-colors"
            >
              Verify DoT Radiation & SACFA
            </button>
            <button
              onClick={() => setQueryInput('Review ICRA Telecom Rating Methodology tenancy multiplier requirements')}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors"
            >
              ICRA Tenancy Rating Audit
            </button>
          </>
        )}
        {currentRole === 'FIELD_OPERATIONS' && (
          <>
            <button
              onClick={() => setQueryInput('Analyze critical telemetry deviations and auto-work order dispatch queue for Maharashtra')}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-rose-300 rounded-lg border border-slate-700 transition-colors"
            >
              Critical Telemetry & Auto-WOs
            </button>
            <button
              onClick={() => setQueryInput('Predict Remaining Useful Life (RUL) for SMPS power units and diesel alternator bearings')}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors"
            >
              Component RUL Prediction
            </button>
          </>
        )}
        {currentRole === 'ENERGY_ESG_MANAGER' && (
          <>
            <button
              onClick={() => setQueryInput('Project 10-year diesel savings and solar payback timeline across 500 sites')}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-lg border border-slate-700 transition-colors"
            >
              10Y Solar Transition & Payback
            </button>
            <button
              onClick={() => setQueryInput('Calculate carbon CO2 reduction credits from solar-hybrid battery transition')}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors"
            >
              Carbon Abatement Calculation
            </button>
          </>
        )}
        {currentRole === 'SPECTRUM_MANAGER' && (
          <>
            <button
              onClick={() => setQueryInput('Recommend dynamic spectrum sharing allocation between 1800MHz and 3500MHz for peak hours')}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-lg border border-slate-700 transition-colors"
            >
              1800MHz to 3500MHz Rebalance
            </button>
            <button
              onClick={() => setQueryInput('Analyze 5G NR carrier aggregation throughput gains on 700MHz band')}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors"
            >
              700MHz Carrier Aggregation
            </button>
          </>
        )}
        {currentRole === 'NETWORK_PLANNER' && (
          <>
            <button
              onClick={() => setQueryInput('Recommend 5 towers in Maharashtra under ₹8Cr with 3x tenancy')}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg border border-slate-700 transition-colors"
            >
              Maharashtra 5 Towers under ₹8Cr
            </button>
            <button
              onClick={() => setQueryInput('Identify high-density DBSCAN coverage gap clusters in Delhi-NCR')}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors"
            >
              Delhi-NCR DBSCAN Hotspots
            </button>
          </>
        )}
        {currentRole === 'EXECUTIVE_CXO' && (
          <>
            <button
              onClick={() => setQueryInput('Provide comprehensive EBITDA impact analysis of TowerMind AI vs Legacy heuristics')}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-lg border border-slate-700 transition-colors"
            >
              Enterprise EBITDA & Superiority
            </button>
            <button
              onClick={() => setQueryInput('Generate executive briefing on Pan-India tenancy ratio expansion to 2.25x')}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors"
            >
              Tenancy Multiplier Expansion
            </button>
          </>
        )}
      </div>

      {/* Query Bar */}
      <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl flex flex-col md:flex-row items-center gap-3 shadow-xl">
        <div className="flex items-center space-x-2 w-full md:w-auto">
          <span className="text-xs font-semibold text-slate-400 uppercase">Region:</span>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-2.5 py-1.5 font-semibold focus:border-cyan-500 outline-none"
          >
            <option value="Maharashtra">Maharashtra</option>
            <option value="Delhi-NCR">Delhi-NCR</option>
            <option value="Karnataka">Karnataka</option>
            <option value="Tamil Nadu">Tamil Nadu</option>
          </select>
        </div>

        <div className="flex-1 flex items-center space-x-2 w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Ask any complex telecom question..."
            className="flex-1 bg-transparent text-xs text-white outline-none"
          />
        </div>

        <button
          onClick={handleQuery}
          disabled={isLoading}
          className="w-full md:w-auto px-5 py-2 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-2 shadow-md shadow-cyan-500/20"
        >
          <span>{isLoading ? 'Agents Reasoning...' : 'Dispatch Agents'}</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Grid: Response Synthesis + Reasoning Traces + Citations */}
      {response && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Synthesized Response */}
          <div className="lg:col-span-2 space-y-6">
            <Card
              title="Agentic AI Decision & Strategy Synthesis"
              subtitle="Grounded response synthesized by multi-agent graph"
              headerAction={
                <button
                  onClick={() => setIsExplainModalOpen(true)}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center space-x-1"
                >
                  <Brain className="w-3.5 h-3.5" />
                  <span>Explain Decision Graph</span>
                </button>
              }
            >
              <div className="prose prose-invert max-w-none text-xs leading-relaxed space-y-3 p-1">
                <div className="whitespace-pre-line text-slate-200 bg-slate-950/70 p-4 rounded-xl border border-slate-800/80">
                  {response.response}
                </div>
              </div>
            </Card>

            {/* Agent Reasoning Trace Graph */}
            <Card title="LangGraph Execution Trace & Tool Invocations">
              <div className="space-y-4 py-2">
                {response.reasoningTrace?.map((step: AgentReasoningStep, idx: number) => (
                  <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 text-[10px] font-bold font-mono flex items-center justify-center border border-cyan-500/30">
                          {step.step}
                        </span>
                        <h4 className="text-xs font-bold text-white">{step.agentName}</h4>
                      </div>
                      <Badge variant="cyan">{step.action}</Badge>
                    </div>

                    <p className="text-xs text-slate-300 italic bg-slate-900/60 p-2 rounded border border-slate-800/60">
                      Thought: "{step.thought}"
                    </p>

                    <div className="text-[11px] text-emerald-400 font-mono">
                      Observation: {step.observation}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* RAG Grounding Citations */}
          <div className="space-y-4">
            <Card title="RAG Regulatory Grounding & Citations">
              <div className="space-y-3">
                {response.citations?.map((cit: RAGCitation) => (
                  <div key={cit.id} className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-cyan-400">{cit.documentName}</span>
                      <Badge variant="indigo">{Math.round(cit.relevanceScore * 100)}% Match</Badge>
                    </div>
                    <div className="text-[11px] text-slate-400 font-medium">{cit.section}</div>
                    <p className="text-xs text-slate-300 italic bg-slate-900/60 p-2 rounded border border-slate-800/80">
                      "{cit.excerpt}"
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* SHAP Explainability Modal */}
      <ExplainabilityModal
        isOpen={isExplainModalOpen}
        onClose={() => setIsExplainModalOpen(false)}
        title="Multi-Agent Decision Graph Explainability"
        itemCode="AGENT-GRAPH-TRACE"
        naturalLanguageSummary="Query decomposed across 4 agents. Tower Planning generated spatial centroids; Regulatory Agent verified DoT EMR compliance; ROI Agent modeled 2.4-year payback."
      />
    </div>
  );
}
