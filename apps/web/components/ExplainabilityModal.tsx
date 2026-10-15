'use client';

import React from 'react';
import { X, Brain, FileText, CheckCircle2 } from 'lucide-react';
import { Badge } from '@towermind/ui';

export interface ExplainabilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  itemCode: string;
  shapFactors?: { feature: string; importance: number; direction: 'positive' | 'negative' }[];
  citations?: { id: string; documentName: string; section: string; excerpt: string; relevanceScore: number }[];
  naturalLanguageSummary?: string;
}

export const ExplainabilityModal: React.FC<ExplainabilityModalProps> = ({
  isOpen,
  onClose,
  title,
  itemCode,
  shapFactors = [
    { feature: "Population Demand Density", importance: 0.45, direction: "positive" },
    { feature: "XGBoost Coverage Gap Gain", importance: 0.35, direction: "positive" },
    { feature: "Distance to Neighboring Tower", importance: 0.18, direction: "positive" },
    { feature: "Municipal Permitting Risk", importance: -0.12, direction: "negative" }
  ],
  citations = [
    {
      id: "CIT-DOT-001",
      documentName: "DoT Circular No. 800-15/2010-VAS",
      section: "Clause 4.2 - EMR Radiation Norms",
      excerpt: "Prescribed 0.45 W/m² maximum power density limit for 900MHz frequency band (1/10th of ICNIRP international norm).",
      relevanceScore: 0.96
    }
  ],
  naturalLanguageSummary = "This decision was synthesized by the Tower Planning & ROI Optimizer agents. 45% of the recommendation weight stems from high subscriber demand density, reinforced by DoT radiation safety clearance."
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-2xl w-full p-6 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-white tracking-tight">AI Explainability & SHAP Trace</h2>
                <Badge variant="cyan">{itemCode}</Badge>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="py-5 overflow-y-auto space-y-6 flex-1 pr-1">
          {/* Summary Box */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Executive Reasoning Synthesis
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">{naturalLanguageSummary}</p>
          </div>

          {/* SHAP Feature Importance Bars */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              TreeSHAP Feature Importances (Shapley Value Contribution)
            </h3>
            <div className="space-y-3">
              {shapFactors.map((factor, idx) => {
                const pct = Math.abs(factor.importance) * 100;
                const isPos = factor.direction === 'positive';
                return (
                  <div key={idx} className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/60">
                    <div className="flex justify-between text-xs mb-1 font-medium">
                      <span className="text-slate-200">{factor.feature}</span>
                      <span className={isPos ? 'text-emerald-400 font-mono' : 'text-rose-400 font-mono'}>
                        {isPos ? '+' : '-'}{(Math.abs(factor.importance)).toFixed(2)} SHAP
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${isPos ? 'bg-emerald-500' : 'bg-rose-500'}`}
                        style={{ width: `${Math.min(100, Math.max(8, pct))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RAG Citations */}
          {citations && citations.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-cyan-400" /> Regulatory Grounding & RAG Citations
              </h3>
              <div className="space-y-3">
                {citations.map((cit) => (
                  <div key={cit.id} className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-cyan-300">{cit.documentName}</span>
                      <Badge variant="indigo">{Math.round(cit.relevanceScore * 100)}% Match</Badge>
                    </div>
                    <div className="text-xs font-medium text-slate-400 mb-1">{cit.section}</div>
                    <p className="text-xs text-slate-300 italic bg-slate-900/60 p-2 rounded border border-slate-800/80">
                      "{cit.excerpt}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Close Explanation
          </button>
        </div>
      </div>
    </div>
  );
};
