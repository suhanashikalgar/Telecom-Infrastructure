'use client';

import React, { useState, useEffect } from 'react';
import { Card, Badge, StatCard } from '@towermind/ui';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { ExplainabilityModal } from '../../../components/ExplainabilityModal';
import {
  Zap,
  Leaf,
  TrendingDown,
  DollarSign,
  Sun,
  ShieldCheck,
  Brain,
  Sliders,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { useRoleStore } from '../../../store/useRoleStore';

export default function EnergyForecastingPage() {
  const { currentRole, profile } = useRoleStore();
  const [isCapexApproved, setIsCapexApproved] = useState(false);
  const [timeframe, setTimeframe] = useState<'1y' | '5y'>('5y');
  const [towerCount, setTowerCount] = useState(500);
  const [solarPenetration, setSolarPenetration] = useState(75);
  const [energyData, setEnergyData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExplainModalOpen, setIsExplainModalOpen] = useState(false);

  const fetchEnergyForecast = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`http://localhost:8000/api/v1/energy/forecast?timeframe=${timeframe}&tower_count=${towerCount}`);
      const data = await res.json();
      setEnergyData(data);
    } catch (err) {
      setEnergyData({
        timeframe: timeframe,
        towerCount: towerCount,
        dieselScenarioCostCr: 42.5,
        solarHybridScenarioCostCr: 26.8,
        savingsPct: 36.9,
        co2ReductionTons: 1420.5,
        forecast: Array.from({ length: 12 }, (_, i) => ({
          timestamp: `2027-0${i+1}`,
          kwh: 1550000 + i * 25000,
          dieselLitres: 434000 - i * 15000,
          costInr: 35000000 - i * 800000,
          ciLower: 1450000,
          ciUpper: 1650000
        }))
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEnergyForecast();
  }, [timeframe, towerCount]);

  const rawSavingsCr = (energyData?.dieselScenarioCostCr || 42.5) - (energyData?.solarHybridScenarioCostCr || 26.8);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="amber">Module 3</Badge>
            <span className="bg-slate-800 text-amber-300 border border-slate-700 text-xs px-2.5 py-0.5 rounded-full font-semibold">
              Role: {profile.title}
            </span>
            {currentRole === 'ENERGY_ESG_MANAGER' && (
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs px-2 py-0.5 rounded-full font-medium">
                ESG Decarbonization Authority
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">5-10 Year Energy & Solar Transition Forecast</h1>
          <p className="text-xs text-slate-400 mt-1">
            LSTM-Attention + GRU + Prophet multi-year ensemble load forecaster & Diesel-to-Solar green ROI transition calculator.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex bg-slate-900 border border-slate-700 rounded-xl p-1 text-xs">
            <button
              onClick={() => setTimeframe('1y')}
              className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                timeframe === '1y' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'
              }`}
            >
              1 Year Forecast
            </button>
            <button
              onClick={() => setTimeframe('5y')}
              className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                timeframe === '5y' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'
              }`}
            >
              5 Year Forecast
            </button>
          </div>

          <div className="flex items-center bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 space-x-2 text-xs">
            <span className="text-slate-400 font-medium">Towers Analyzed:</span>
            <input
              type="number"
              value={towerCount}
              onChange={(e) => setTowerCount(parseInt(e.target.value) || 100)}
              className="w-16 bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-white font-mono text-xs focus:border-amber-500 outline-none"
              step="100"
            />
          </div>
        </div>
      </div>

      {/* Top Energy Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          label="Diesel-to-Solar Savings"
          value={`${energyData?.savingsPct || 36.9}%`}
          trend="up"
          trendValue={`Saves ₹${rawSavingsCr.toFixed(2)} Cr`}
          subtext="Across Portfolio"
          icon={<DollarSign className="w-5 h-5 text-emerald-400" />}
        />
        <StatCard
          label="Carbon Emissions Cut"
          value={`${energyData?.co2ReductionTons || 1420} Tons`}
          trend="up"
          trendValue="CO2 Metric Reduction"
          subtext="Green Telecom Goal"
          icon={<Leaf className="w-5 h-5 text-emerald-400" />}
        />
        <StatCard
          label="Baseline Diesel Scenario"
          value={`₹${energyData?.dieselScenarioCostCr || 42.5} Cr`}
          subtext="100% Diesel Dependence"
          icon={<Zap className="w-5 h-5 text-rose-400" />}
        />
        <StatCard
          label="Solar-Hybrid Scenario"
          value={`₹${energyData?.solarHybridScenarioCostCr || 26.8} Cr`}
          subtext={`${solarPenetration}% Solar Penetration`}
          icon={<Sun className="w-5 h-5 text-amber-400" />}
        />
      </div>

      {/* Interactive Chart + Transition Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recharts Forecast Curve */}
        <div className="lg:col-span-2 space-y-4">
          <Card
            title={`Multi-Year Energy Load & Cost Trajectory (${timeframe.toUpperCase()})`}
            subtitle="LSTM-Attention forecast with confidence bounds"
            headerAction={
              <button
                onClick={() => setIsExplainModalOpen(true)}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center space-x-1"
              >
                <Brain className="w-3.5 h-3.5" />
                <span>Explain Forecast Parameters</span>
              </button>
            }
          >
            <div className="h-[360px] w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={energyData?.forecast || []}>
                  <defs>
                    <linearGradient id="colorKwh" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="timestamp" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="kwh" stroke="#f59e0b" strokeWidth={2.5} fillOpacity={1} fill="url(#colorKwh)" name="Energy Demand (kWh)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Renewable Transition Simulator */}
        <div className="space-y-4">
          <Card title="Solar-Hybrid Transition Simulator">
            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300 font-semibold">Target Solar Penetration</span>
                  <span className="text-amber-400 font-bold font-mono">{solarPenetration}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="90"
                  value={solarPenetration}
                  onChange={(e) => setSolarPenetration(parseInt(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Diesel Consumption Avoided:</span>
                  <strong className="text-emerald-400 font-mono">530,000 Litres/yr</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Solar Panel Installation CAPEX:</span>
                  <strong className="text-white font-mono">₹4.2 Cr</strong>
                </div>
                <div className="flex justify-between border-t border-slate-900 pt-2 font-semibold">
                  <span className="text-slate-200">Transition Payback Period:</span>
                  <strong className="text-cyan-400 font-mono">2.1 Years</strong>
                </div>
              </div>

              <button className="w-full py-2.5 bg-gradient-to-r from-amber-600 to-emerald-600 hover:from-amber-500 hover:to-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-amber-500/20">
                Approve Green Solar Transition Plan
              </button>
            </div>
          </Card>
        </div>
      </div>

      {/* SHAP Explainability Modal */}
      <ExplainabilityModal
        isOpen={isExplainModalOpen}
        onClose={() => setIsExplainModalOpen(false)}
        title="Energy Load & 5-Year Forecast Explainability"
        itemCode="MOD-03-ENERGY"
        shapFactors={[
          { feature: "5G Data Traffic Scaling Multiplier", importance: 0.51, direction: "positive" },
          { feature: "Solar Hybrid Irradiance Offset", importance: -0.32, direction: "negative" },
          { feature: "Grid Outage Frequency & Peak Temp", importance: 0.12, direction: "positive" }
        ]}
        naturalLanguageSummary="Energy demand growth is driven by 5G network expansion (+51% SHAP weight), offset by 32% cost reductions via solar hybrid deployment."
      />
    </div>
  );
}
