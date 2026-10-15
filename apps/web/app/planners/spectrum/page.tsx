'use client';

import React, { useState, useEffect } from 'react';
import { Card, Badge, StatCard } from '@towermind/ui';
import { SpectrumAllocation } from '@towermind/types';
import { ExplainabilityModal } from '../../../components/ExplainabilityModal';
import {
  TrendingUp,
  Radio,
  AlertTriangle,
  CheckCircle2,
  Brain,
  Layers,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { useRoleStore } from '../../../store/useRoleStore';

export default function SpectrumManagementPage() {
  const { currentRole, profile } = useRoleStore();
  const [region, setRegion] = useState('Maharashtra');
  const [spectrumData, setSpectrumData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExplainModalOpen, setIsExplainModalOpen] = useState(false);

  const fetchSpectrum = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`http://localhost:8000/api/v1/spectrum/optimize?region=${encodeURIComponent(region)}`);
      const data = await res.json();
      setSpectrumData(data);
    } catch (err) {
      setSpectrumData({
        region: region,
        avgSpectrumUtilizationPct: 82.4,
        allocations: [
          {
            region: region,
            frequencyBand: '700MHz',
            totalSpectrumMHz: 20,
            utilizedSpectrumMHz: 13.2,
            congestionProbability: 0.35,
            recommendedAction: 'Optimal coverage utilization on 700MHz deep indoor band.',
            qosGainPct: 5.0
          },
          {
            region: region,
            frequencyBand: '1800MHz',
            totalSpectrumMHz: 40,
            utilizedSpectrumMHz: 37.8,
            congestionProbability: 0.88,
            recommendedAction: 'Dynamic Bandwidth Reallocation: Shift 10MHz traffic to 3500MHz via Carrier Aggregation.',
            qosGainPct: 28.5
          },
          {
            region: region,
            frequencyBand: '3500MHz (5G)',
            totalSpectrumMHz: 100,
            utilizedSpectrumMHz: 68.5,
            congestionProbability: 0.52,
            recommendedAction: 'Enable 4G/5G Dynamic Spectrum Sharing (DSS) during peak traffic hours.',
            qosGainPct: 16.0
          }
        ]
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSpectrum();
  }, [region]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="indigo">Module 4</Badge>
            <span className="bg-slate-800 text-indigo-300 border border-slate-700 text-xs px-2.5 py-0.5 rounded-full font-semibold">
              Role: {profile.title}
            </span>
            {currentRole === 'SPECTRUM_MANAGER' && (
              <span className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs px-2 py-0.5 rounded-full font-medium">
                DSS Carrier Control Authorized
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">Spectrum Management & Dynamic Bandwidth</h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time spectrum usage analysis, congestion prediction, and 4G/5G Dynamic Spectrum Sharing (DSS) optimizer.
          </p>
        </div>

        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 font-semibold focus:border-indigo-500 outline-none"
        >
          <option value="Maharashtra">Maharashtra Circle</option>
          <option value="Delhi-NCR">Delhi-NCR Circle</option>
          <option value="Karnataka">Karnataka Circle</option>
          <option value="Tamil Nadu">Tamil Nadu Circle</option>
        </select>
      </div>

      {/* Top Spectrum Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          label="Average Circle Utilization"
          value={`${spectrumData?.avgSpectrumUtilizationPct || 82.4}%`}
          trend={spectrumData?.avgSpectrumUtilizationPct > 80 ? 'down' : 'up'}
          trendValue={spectrumData?.avgSpectrumUtilizationPct > 80 ? 'High Congestion' : 'Optimal'}
          subtext="Across All Bands"
          icon={<Radio className="w-5 h-5 text-indigo-400" />}
        />
        <StatCard
          label="Max Congested Band"
          value="1800MHz"
          trend="down"
          trendValue="88% Peak Load"
          subtext="Requires Carrier Aggregation"
          icon={<AlertTriangle className="w-5 h-5 text-rose-400" />}
        />
        <StatCard
          label="Projected QoS Improvement"
          value="+28.5%"
          trend="up"
          trendValue="Post DSS Allocation"
          subtext="Zero Dropped Calls"
          icon={<TrendingUp className="w-5 h-5 text-emerald-400" />}
        />
      </div>

      {/* Spectrum Allocations Cards */}
      <Card
        title={`Frequency Band Utilization & Reallocation Recommendations: ${region}`}
        subtitle="Dynamic spectrum sharing (DSS) and carrier aggregation strategy"
        headerAction={
          <button
            onClick={() => setIsExplainModalOpen(true)}
            className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center space-x-1"
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Explain Allocation Logic</span>
          </button>
        }
      >
        <div className="space-y-4 py-2">
          {spectrumData?.allocations?.map((alloc: SpectrumAllocation, idx: number) => {
            const usedMHz = alloc.utilizedSpectrumMHz || 35;
            const totalMHz = alloc.totalSpectrumMHz || 40;
            const utilPct = alloc.utilizationPct || Math.round((usedMHz / totalMHz) * 100);
            const congProb = alloc.congestionProbability || 0.45;
            const isCongested = congProb > 0.75;

            return (
              <div key={idx} className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-xl border ${
                      isCongested ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
                    }`}>
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-sm font-bold text-white">{alloc.frequencyBand || alloc.band} Band</h3>
                        <Badge variant={isCongested ? 'rose' : 'indigo'}>
                          {utilPct}% Utilized
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-300 mt-0.5">{alloc.recommendedAction || alloc.recommendation}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs text-slate-500 uppercase font-semibold">QoS Gain</div>
                    <div className="text-sm font-bold text-emerald-400 font-mono">+{alloc.qosGainPct || 18}%</div>
                  </div>
                </div>

                {/* Utilization Bar */}
                <div>
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>Spectrum Used: {usedMHz} / {totalMHz} MHz</span>
                    <span>Congestion Risk: {Math.round(congProb * 100)}%</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isCongested ? 'bg-rose-500' : 'bg-indigo-500'}`}
                      style={{ width: `${utilPct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Explainability Modal */}
      <ExplainabilityModal
        isOpen={isExplainModalOpen}
        onClose={() => setIsExplainModalOpen(false)}
        title="Spectrum Reallocation Logic"
        itemCode="MOD-04-SPECTRUM"
        shapFactors={[
          { feature: "1800MHz Peak Hour Traffic Density", importance: 0.55, direction: "positive" },
          { feature: "3500MHz 5G Available Channel Headroom", importance: -0.28, direction: "negative" }
        ]}
        naturalLanguageSummary="Carrier aggregation recommendation is triggered by 88% congestion probability on 1800MHz LTE band."
      />
    </div>
  );
}
