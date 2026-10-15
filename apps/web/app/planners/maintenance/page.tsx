'use client';

import React, { useState, useMemo } from 'react';
import { Card, Badge, StatCard } from '@towermind/ui';
import { PAN_INDIA_TOWER_DATASET } from '../../../data/panIndiaTowerDataset';
import { ExplainabilityModal } from '../../../components/ExplainabilityModal';
import {
  Wrench,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Activity,
  Cpu,
  Radio,
  X,
  Search,
  Filter,
  ArrowUpDown,
  FileCheck,
  Brain,
  Sliders,
  Target,
  Shuffle,
  ShieldCheck,
  Zap,
  Eye,
  Send
} from 'lucide-react';
import { useRoleStore } from '../../../store/useRoleStore';

// Top-level utility functions
function roundNum(n: number, decimals: number) {
  return parseFloat(n.toFixed(decimals));
}

export default function PredictiveMaintenancePage() {
  const { currentRole, profile, hasPermission } = useRoleStore();
  const [dispatchedTowers, setDispatchedTowers] = useState<string[]>([]);
  const [acknowledgedWos, setAcknowledgedWos] = useState<string[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRiskFilter, setSelectedRiskFilter] = useState('ALL');
  const [selectedRegionFilter, setSelectedRegionFilter] = useState('ALL');
  const [selectedOwnerFilter, setSelectedOwnerFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'health_asc' | 'health_desc' | 'rul_asc' | 'traffic_desc'>('health_asc');

  // Selected tower for deep-dive telemetry inspection (out of all 500 towers)
  const [selectedTowerId, setSelectedTowerId] = useState<string>('TWR_MUM_URB_001');
  const [isExplainModalOpen, setIsExplainModalOpen] = useState(false);

  // Compute 500-Tower Health Telemetry Data dynamically from dataset
  const allTowersHealth = useMemo(() => {
    return PAN_INDIA_TOWER_DATASET.map((t: any, idx: number) => {
      // Deterministic synthetic telemetry grounded on real site attributes
      const isCritical = (idx % 18 === 0) || (t.dieselConsumptionLpd > 18.0);
      const isHigh = !isCritical && ((idx % 7 === 0) || (t.monthlyOpexInr > 160000));
      const isMedium = !isCritical && !isHigh && (idx % 4 === 0);
      
      let healthScore = 92 - (idx % 15) * 2;
      let riskLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'HEALTHY' = 'HEALTHY';
      let component = 'Cooling Fan System';
      let rulDays = 90 - (idx % 30);
      let workOrderId: string | undefined = undefined;

      if (isCritical) {
        healthScore = 38 + (idx % 12);
        riskLevel = 'CRITICAL';
        component = (idx % 2 === 0) ? 'SMPS Power Unit' : 'Diesel Generator Alternator';
        rulDays = 2 + (idx % 5);
        workOrderId = `WO-${t.id.replace('TWR_', '')}-0917`;
      } else if (isHigh) {
        healthScore = 56 + (idx % 14);
        riskLevel = 'HIGH';
        component = (idx % 2 === 0) ? 'Battery Bank Cells' : 'DC Power Rectifier';
        rulDays = 8 + (idx % 10);
        workOrderId = `WO-${t.id.replace('TWR_', '')}-0922`;
      } else if (isMedium) {
        healthScore = 72 + (idx % 12);
        riskLevel = 'MEDIUM';
        component = 'HVAC Compressor Filter';
        rulDays = 22 + (idx % 20);
      }

      // Sensor telemetry streams
      const tempC = roundNum(32.5 + (100 - healthScore) * 0.35 + (idx % 5), 1);
      const voltageV = roundNum(53.5 - (100 - healthScore) * 0.12, 1);
      const vibrationHz = roundNum(1.2 + (100 - healthScore) * 0.08, 2);
      const fuelPct = Math.max(12, 95 - (idx % 60) * 1.5);
      const batterySohPct = Math.max(45, Math.min(99, healthScore + 5));

      return {
        ...t,
        healthScore,
        riskLevel,
        component,
        rulDays,
        workOrderId,
        tempC,
        voltageV,
        vibrationHz,
        fuelPct,
        batterySohPct,
        zScore: roundNum(0.4 + (100 - healthScore) * 0.035, 2)
      };
    });
  }, []);

  // Filtered & Sorted Towers List (Across all 500 towers)
  const filteredTowers = useMemo(() => {
    return allTowersHealth.filter((t: any) => {
      const queryLower = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery || 
        t.id.toLowerCase().includes(queryLower) ||
        t.name.toLowerCase().includes(queryLower) ||
        t.district.toLowerCase().includes(queryLower) ||
        t.state.toLowerCase().includes(queryLower);

      const matchesRisk = selectedRiskFilter === 'ALL' || t.riskLevel === selectedRiskFilter;
      const matchesRegion = selectedRegionFilter === 'ALL' || t.region === selectedRegionFilter || t.state === selectedRegionFilter;
      const matchesOwner = selectedOwnerFilter === 'ALL' || t.towerOwner.toLowerCase().includes(selectedOwnerFilter.toLowerCase());

      return matchesSearch && matchesRisk && matchesRegion && matchesOwner;
    }).sort((a: any, b: any) => {
      if (sortBy === 'health_asc') return a.healthScore - b.healthScore;
      if (sortBy === 'health_desc') return b.healthScore - a.healthScore;
      if (sortBy === 'rul_asc') return a.rulDays - b.rulDays;
      if (sortBy === 'traffic_desc') return b.currentTrafficGbps - a.currentTrafficGbps;
      return 0;
    });
  }, [allTowersHealth, searchQuery, selectedRiskFilter, selectedRegionFilter, selectedOwnerFilter, sortBy]);

  // Active Selected Tower Object
  const selectedTower = useMemo(() => {
    return allTowersHealth.find((t: any) => t.id === selectedTowerId) || allTowersHealth[0];
  }, [allTowersHealth, selectedTowerId]);

  // Global Health Summary Statistics
  const healthStats = useMemo(() => {
    const total = allTowersHealth.length;
    const critical = allTowersHealth.filter((t: any) => t.riskLevel === 'CRITICAL').length;
    const high = allTowersHealth.filter((t: any) => t.riskLevel === 'HIGH').length;
    const healthy = allTowersHealth.filter((t: any) => t.riskLevel === 'HEALTHY').length;
    const activeWorkOrders = allTowersHealth.filter((t: any) => t.workOrderId !== undefined).length;
    const avgHealth = Math.round(allTowersHealth.reduce((acc: number, t: any) => acc + t.healthScore, 0) / total);

    return { total, critical, high, healthy, activeWorkOrders, avgHealth };
  }, [allTowersHealth]);

  // Quick Select Helpers
  const handleSelectLowestHealth = () => {
    const lowest = [...allTowersHealth].sort((a, b) => a.healthScore - b.healthScore)[0];
    if (lowest) setSelectedTowerId(lowest.id);
  };

  const handleSelectTopWorkOrder = () => {
    const woSite = allTowersHealth.find((t: any) => t.workOrderId !== undefined);
    if (woSite) setSelectedTowerId(woSite.id);
  };

  const handleSelectRandom = () => {
    const rand = allTowersHealth[Math.floor(Math.random() * allTowersHealth.length)];
    if (rand) setSelectedTowerId(rand.id);
  };

  const isFieldOps = currentRole === 'FIELD_OPERATIONS' || currentRole === 'EXECUTIVE_CXO';

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950/60 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="rose">Module 2</Badge>
            <Badge variant="cyan">Pan-India 500-Tower Health Telemetry</Badge>
            <span className="text-xs text-slate-400">• Real-Time Anomaly & RUL Monitor</span>

            {isFieldOps ? (
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1 ml-auto">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Role: {profile.title} (Field Dispatch Authorized)
              </span>
            ) : (
              <span className="bg-slate-800 text-slate-300 border border-slate-700 text-xs px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1 ml-auto">
                <Eye className="w-3.5 h-3.5 text-cyan-400" />
                Role: {profile.title} (Read-Only Telemetry)
              </span>
            )}
          </div>

          <h1 className="text-2xl lg:text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <Wrench className="w-8 h-8 text-rose-400 animate-pulse" />
            Predictive Maintenance & 500-Tower Health Engine
          </h1>
          <p className="text-sm text-slate-300 max-w-4xl leading-relaxed">
            Continuous IoT telemetry monitoring across **all 500 present towers**. Random Forest component classification + LSTM Remaining Useful Life (RUL) estimation + Z-Score anomaly detector auto-generating dispatch work orders 30 days ahead of failure.
          </p>
        </div>
      </div>

      {/* Portfolio Health Summary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label="Total Monitored Towers"
          value={`${healthStats.total} Sites`}
          trend="up"
          trendValue="100% Online"
          subtext="Full Inventory Bound"
          icon={<Radio className="w-5 h-5 text-cyan-400" />}
        />
        <StatCard
          label="Critical Risk Towers"
          value={`${healthStats.critical} Sites`}
          trend="down"
          trendValue="Action Required"
          subtext="Health Score < 50%"
          icon={<AlertTriangle className="w-5 h-5 text-rose-400" />}
        />
        <StatCard
          label="High Warning Towers"
          value={`${healthStats.high} Sites`}
          trend="down"
          trendValue="Scheduled Service"
          subtext="Health Score 50-70%"
          icon={<Clock className="w-5 h-5 text-amber-400" />}
        />
        <StatCard
          label="Healthy Towers"
          value={`${healthStats.healthy} Sites`}
          trend="up"
          trendValue="Optimal State"
          subtext="Health Score > 80%"
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-400" />}
        />
        <StatCard
          label="Active OSS/BSS Work Orders"
          value={`${healthStats.activeWorkOrders} WOs`}
          trend="up"
          trendValue="Auto Dispatched"
          subtext="Preventative Service"
          icon={<FileCheck className="w-5 h-5 text-indigo-400" />}
        />
      </div>

      {/* PROMINENT TOWER SELECTOR FILTER BAR (Pick any of 500 towers) */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950/30 to-slate-900 border border-rose-500/40 rounded-2xl p-4 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
            <Target className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider">Specific Tower Telemetry Selector:</span>
              <span className="bg-rose-500/20 text-rose-300 text-[10px] px-2 py-0.5 rounded-full font-mono font-bold border border-rose-500/30">
                500 Sites Available
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Select any tower to focus telemetry monitoring, RUL timelines, and sensor streams.</p>
          </div>
        </div>

        {/* Dropdown & Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Main 500-Tower Select Dropdown */}
          <select
            value={selectedTowerId}
            onChange={(e) => setSelectedTowerId(e.target.value)}
            className="bg-slate-950 border border-rose-500/50 text-white text-xs font-bold rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500 max-w-xs md:max-w-md cursor-pointer shadow-inner"
          >
            {allTowersHealth.map((t: any) => (
              <option key={t.id} value={t.id} className="bg-slate-900 text-slate-200 py-1">
                {t.id} | {t.name} ({t.city}, {t.state}) — Health: {t.healthScore}% [{t.riskLevel}]
              </option>
            ))}
          </select>

          {/* Quick Shortcuts */}
          <button
            onClick={handleSelectLowestHealth}
            title="Inspect lowest health site"
            className="px-3 py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            <span>Lowest Health</span>
          </button>

          <button
            onClick={handleSelectTopWorkOrder}
            title="Inspect active work order site"
            className="px-3 py-2 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <FileCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span>Active WO Site</span>
          </button>

          <button
            onClick={handleSelectRandom}
            title="Inspect random site out of 500"
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <Shuffle className="w-3.5 h-3.5 text-cyan-400" />
            <span>Random</span>
          </button>
        </div>
      </div>

      {/* Deep-Dive Inspection Panel for Selected Specific Tower */}
      {selectedTower && (
        <Card
          title={`Focused Health Telemetry: ${selectedTower.name} (${selectedTower.id})`}
          subtitle={`IoT sensor streams, RUL degradation timeline, and work order status for ${selectedTower.city}, ${selectedTower.state}`}
          headerAction={
            <button
              onClick={() => setIsExplainModalOpen(true)}
              className="bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
            >
              <Brain className="w-4 h-4 text-rose-400" />
              <span>SHAP Telemetry Analysis</span>
            </button>
          }
        >
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 text-xs">
            {/* Health Score Gauge Box */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-semibold uppercase text-[10px]">Site Health Score</span>
                <Badge variant={selectedTower.healthScore < 50 ? 'rose' : (selectedTower.healthScore < 75 ? 'amber' : 'emerald')}>
                  {selectedTower.riskLevel}
                </Badge>
              </div>

              <div className="flex items-baseline justify-center space-x-2 my-2">
                <span className={`text-4xl font-black font-mono ${
                  selectedTower.healthScore < 50 ? 'text-rose-400' : (selectedTower.healthScore < 75 ? 'text-amber-400' : 'text-emerald-400')
                }`}>
                  {selectedTower.healthScore}%
                </span>
                <span className="text-slate-500 text-xs font-semibold">/ 100</span>
              </div>

              <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
                <div
                  className={`h-full transition-all duration-500 ${
                    selectedTower.healthScore < 50 ? 'bg-rose-500' : (selectedTower.healthScore < 75 ? 'bg-amber-500' : 'bg-emerald-500')
                  }`}
                  style={{ width: `${selectedTower.healthScore}%` }}
                />
              </div>

              <div className="text-[11px] text-slate-400 text-center font-mono">
                Anomaly Z-Score: <strong className="text-slate-200">{selectedTower.zScore}</strong> (Norm: &lt; 2.5)
              </div>
            </div>

            {/* Component Failure & RUL Box */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between space-y-3">
              <div className="text-slate-400 font-semibold uppercase text-[10px] flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-rose-400" />
                <span>Component Degradation RUL</span>
              </div>

              <div>
                <div className="text-sm font-bold text-white">{selectedTower.component}</div>
                <div className="text-xs text-rose-400 font-mono font-bold mt-1">
                  Remaining Useful Life: {selectedTower.rulDays} Days Notice
                </div>
              </div>

              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800/80">
                <div className="text-[10px] text-slate-500 uppercase font-semibold">Work Order Status</div>
                {selectedTower.workOrderId ? (
                  <div className="text-xs font-bold text-indigo-400 font-mono mt-0.5 flex items-center gap-1">
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>{selectedTower.workOrderId} (Dispatched)</span>
                  </div>
                ) : (
                  <div className="text-xs text-emerald-400 font-mono mt-0.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>No Active Outage Risk</span>
                  </div>
                )}
              </div>
            </div>

            {/* IoT Live Sensor Streams */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between space-y-2">
              <div className="text-slate-400 font-semibold uppercase text-[10px] flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                <span>Live Telemetry Sensor Stream</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                <div className="bg-slate-900 p-2 rounded border border-slate-800">
                  <span className="text-slate-500">SMPS Temp:</span>
                  <div className={`font-bold ${selectedTower.tempC > 45 ? 'text-rose-400' : 'text-slate-200'}`}>
                    {selectedTower.tempC}°C
                  </div>
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800">
                  <span className="text-slate-500">DC Voltage:</span>
                  <div className="font-bold text-slate-200">{selectedTower.voltageV} V</div>
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800">
                  <span className="text-slate-500">Vibration:</span>
                  <div className="font-bold text-slate-200">{selectedTower.vibrationHz} Hz</div>
                </div>
                <div className="bg-slate-900 p-2 rounded border border-slate-800">
                  <span className="text-slate-500">Battery SOH:</span>
                  <div className="font-bold text-emerald-400">{selectedTower.batterySohPct}%</div>
                </div>
              </div>
            </div>

            {/* Site Ownership & Dimension Details */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between space-y-2">
              <div className="text-slate-400 font-semibold uppercase text-[10px]">Site Specifications</div>

              <div className="space-y-1 text-[11px]">
                <div>Owner: <strong className="text-cyan-400">{selectedTower.towerOwner}</strong></div>
                <div>Anchor: <strong className="text-slate-200">{selectedTower.anchorTenant}</strong></div>
                <div>Tenancy: <strong className="text-slate-200">{selectedTower.tenancyCount} Tenants</strong></div>
                <div>Power: <strong className="text-amber-400">{selectedTower.powerSource}</strong></div>
                <div>Traffic: <strong className="text-emerald-400">{selectedTower.currentTrafficGbps} Gbps</strong></div>
              </div>

              <div className="text-[10px] text-slate-500 font-mono pt-1 border-t border-slate-900">
                Commissioned: {selectedTower.commissioningDate}
              </div>
            </div>

            {/* Interactive Operational Dispatch Actions */}
            <div className="col-span-1 md:col-span-4 mt-3 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-950/60 p-3 rounded-xl">
              <div className="flex items-center space-x-2 text-xs">
                <span className="text-slate-400 font-medium">Field Operations Action:</span>
                {dispatchedTowers.includes(selectedTower.id) ? (
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Maintenance Technician Dispatched to {selectedTower.name}
                  </span>
                ) : (
                  <span className="text-slate-300">
                    {selectedTower.riskLevel === 'CRITICAL' ? 'Immediate On-Site Physical Inspection Recommended' : 'Routine Automated Telemetry Monitoring Active'}
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-2">
                {isFieldOps ? (
                  <>
                    <button
                      onClick={() => {
                        setDispatchedTowers((prev) => [...prev, selectedTower.id]);
                      }}
                      disabled={dispatchedTowers.includes(selectedTower.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                        dispatchedTowers.includes(selectedTower.id)
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-default'
                          : 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20'
                      }`}
                    >
                      <Send className="w-3.5 h-3.5" />
                      {dispatchedTowers.includes(selectedTower.id) ? 'Crew En Route' : 'Dispatch Field Crew'}
                    </button>
                    {selectedTower.workOrderId && (
                      <button
                        onClick={() => {
                          setAcknowledgedWos((prev) => [...prev, selectedTower.workOrderId!]);
                        }}
                        disabled={acknowledgedWos.includes(selectedTower.workOrderId)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          acknowledgedWos.includes(selectedTower.workOrderId)
                            ? 'bg-slate-800 text-slate-500 border border-slate-700'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        }`}
                      >
                        {acknowledgedWos.includes(selectedTower.workOrderId) ? 'WO Acknowledged' : 'Acknowledge WO'}
                      </button>
                    )}
                  </>
                ) : (
                  <span className="text-[11px] text-slate-500 italic">
                    Crew dispatch requires Field Operations or Executive role
                  </span>
                )}
                <button
                  onClick={() => setIsExplainModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                >
                  Inspect SHAP Factors
                </button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Main 500-Tower Health Monitoring Table & Controls */}
      <Card
        title={`All 500 Pan-India Towers Health Monitor (${filteredTowers.length} Displayed)`}
        subtitle="Filter, search, and inspect predictive maintenance telemetry across the full 500 tower inventory"
      >
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
            {/* Search Bar */}
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search by Tower ID, Name, City, State or Owner..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 focus:border-rose-500 rounded-xl pl-9 pr-3 py-2 text-slate-200 outline-none font-medium"
              />
            </div>

            {/* Risk Filter */}
            <div className="flex items-center space-x-1.5">
              <span className="text-slate-400 font-medium">Risk Status:</span>
              <select
                value={selectedRiskFilter}
                onChange={(e) => setSelectedRiskFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 focus:border-rose-500 outline-none cursor-pointer font-semibold"
              >
                <option value="ALL">All Risk Levels</option>
                <option value="CRITICAL">Critical (&lt;50%)</option>
                <option value="HIGH">High Risk (50-70%)</option>
                <option value="HEALTHY">Healthy (&gt;80%)</option>
              </select>
            </div>

            {/* Region Filter */}
            <div className="flex items-center space-x-1.5">
              <span className="text-slate-400 font-medium">Circle:</span>
              <select
                value={selectedRegionFilter}
                onChange={(e) => setSelectedRegionFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 focus:border-rose-500 outline-none cursor-pointer font-semibold"
              >
                <option value="ALL">Pan-India (All)</option>
                <option value="Maharashtra">Maharashtra / Mumbai</option>
                <option value="Delhi-NCR">Delhi-NCR</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="West Bengal">West Bengal</option>
                <option value="Gujarat">Gujarat</option>
                <option value="Telangana">Telangana</option>
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center space-x-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 focus:border-rose-500 outline-none cursor-pointer font-semibold"
              >
                <option value="health_asc">Health Score (Lowest First)</option>
                <option value="health_desc">Health Score (Highest First)</option>
                <option value="rul_asc">RUL Days (Shortest First)</option>
                <option value="traffic_desc">Traffic Gbps (Highest First)</option>
              </select>
            </div>
          </div>

          {/* 500-Tower Scrollable Data Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800 max-h-[560px]">
            <table className="w-full text-xs text-left select-none">
              <thead className="bg-slate-950 text-slate-400 uppercase font-bold text-[10px] border-b border-slate-800 sticky top-0 z-10">
                <tr>
                  <th className="p-3">Tower ID & Name</th>
                  <th className="p-3">Location & Owner</th>
                  <th className="p-3">Health Score</th>
                  <th className="p-3">Degrading Component</th>
                  <th className="p-3">RUL Notice</th>
                  <th className="p-3">Sensors (Temp / Volt)</th>
                  <th className="p-3">Work Order</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium bg-slate-900/40">
                {filteredTowers.map((twr: any) => {
                  const isSelected = selectedTowerId === twr.id;

                  return (
                    <tr
                      key={twr.id}
                      onClick={() => setSelectedTowerId(twr.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-rose-950/30 border-l-4 border-l-rose-500' : 'hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="p-3">
                        <div className="font-bold text-white flex items-center gap-1.5">
                          <Radio className={`w-3.5 h-3.5 ${
                            twr.riskLevel === 'CRITICAL' ? 'text-rose-400 animate-pulse' : (twr.riskLevel === 'HIGH' ? 'text-amber-400' : 'text-emerald-400')
                          }`} />
                          <span>{twr.id}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 max-w-[180px] truncate">{twr.name}</div>
                      </td>

                      <td className="p-3">
                        <div className="text-slate-200 font-semibold">{twr.city}, {twr.state}</div>
                        <div className="text-[10px] text-cyan-400">{twr.towerOwner}</div>
                      </td>

                      <td className="p-3">
                        <div className="flex items-center space-x-2">
                          <span className={`font-mono font-bold w-10 ${
                            twr.healthScore < 50 ? 'text-rose-400' : (twr.healthScore < 75 ? 'text-amber-400' : 'text-emerald-400')
                          }`}>
                            {twr.healthScore}%
                          </span>
                          <div className="w-16 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-full ${
                                twr.healthScore < 50 ? 'bg-rose-500' : (twr.healthScore < 75 ? 'bg-amber-500' : 'bg-emerald-500')
                              }`}
                              style={{ width: `${twr.healthScore}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="p-3 text-slate-300 font-medium">
                        {twr.component}
                      </td>

                      <td className="p-3">
                        <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                          twr.rulDays < 7 ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : (twr.rulDays < 20 ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400')
                        }`}>
                          {twr.rulDays} Days
                        </span>
                      </td>

                      <td className="p-3 font-mono text-[11px] text-slate-400">
                        {twr.tempC}°C • {twr.voltageV}V
                      </td>

                      <td className="p-3 font-mono">
                        {twr.workOrderId ? (
                          <span className="text-indigo-400 font-bold bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                            {twr.workOrderId}
                          </span>
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </td>

                      <td className="p-3 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTowerId(twr.id);
                            setIsExplainModalOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                        >
                          Inspect SHAP
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </Card>

      {/* SHAP Explainability Inspection Modal */}
      {selectedTower && (
        <ExplainabilityModal
          isOpen={isExplainModalOpen}
          onClose={() => setIsExplainModalOpen(false)}
          title={`Predictive Maintenance SHAP Analysis: ${selectedTower.name}`}
          itemCode={selectedTower.id}
          shapFactors={[
            { feature: `Operating Temperature (${selectedTower.tempC}°C)`, importance: 0.46, direction: selectedTower.tempC > 42 ? "positive" : "negative" },
            { feature: `SMPS Voltage Level (${selectedTower.voltageV}V)`, importance: 0.28, direction: "positive" },
            { feature: `Mechanical Vibration (${selectedTower.vibrationHz}Hz)`, importance: 0.16, direction: "positive" },
            { feature: `Diesel Generator Fuel Level (${selectedTower.fuelPct}%)`, importance: 0.10, direction: "negative" }
          ]}
          naturalLanguageSummary={`Random Forest classifier flagged ${selectedTower.component} with a health score of ${selectedTower.healthScore}% and estimated Remaining Useful Life of ${selectedTower.rulDays} Days due to thermal deviation (Z-score: ${selectedTower.zScore}).`}
        />
      )}
    </div>
  );
}
