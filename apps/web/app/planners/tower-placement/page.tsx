'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, Badge, StatCard } from '@towermind/ui';
import { GeospatialMap, RadiusAnalysisResult } from '../../../components/GeospatialMap';
import { ExplainabilityModal } from '../../../components/ExplainabilityModal';
import { TowerCandidate, Region, Tower } from '@towermind/types';
import { PAN_INDIA_TOWER_DATASET } from '../../../data/panIndiaTowerDataset';
import {
  Radio,
  MapPin,
  Search,
  CheckCircle2,
  AlertTriangle,
  Brain,
  Layers,
  ArrowRight,
  Sparkles,
  Building2,
  Landmark,
  ShieldCheck,
  Globe,
  Map,
  Crosshair,
  TrendingUp,
  Activity,
  RotateCcw,
  ChevronRight,
  Sliders,
  DollarSign
} from 'lucide-react';
import { useRoleStore } from '../../../store/useRoleStore';

// 3 Explicit Analysis State Modes
export type AnalysisMode = 'STATE_1_NATIONAL' | 'STATE_2_AREA' | 'STATE_3_RADIUS';

export interface ActiveScope {
  mode: AnalysisMode;
  country: string; // 'India'
  circle: Region;  // 'All India' or specific
  district: string; // 'All Districts' or specific city/district
  area: string;     // 'All Areas' or specific sub-area
  lat?: number;
  lon?: number;
  radiusKm?: number;
}

const LOCATION_DATA: Record<string, Record<string, string[]>> = {
  'Maharashtra': {
    'Mumbai': ['Bandra Kurla Complex (BKC)', 'Andheri East Tech Zone', 'Lower Parel', 'Powai IT Corridor', 'Navi Mumbai Belapur'],
    'Pune': ['Hinjewadi Phase 1 IT Park', 'Kharadi EON IT Zone', 'Kothrud Residential', 'Viman Nagar Hub', 'Hadapsar Cybercity'],
    'Nagpur': ['MIHAN SEZ Corridor', 'Civil Lines', 'Sitabuldi Commercial Hub', 'Manewada'],
    'Nashik': ['Ambad MIDC Industrial', 'Satpur Tech Park', 'Gangapur Road']
  },
  'Delhi-NCR': {
    'New Delhi': ['Connaught Place CBD', 'Nehru Place Tech Market', 'Okhla Industrial Phase 3', 'Vasant Kunj Corridor'],
    'Gurugram': ['DLF Cyber City', 'Golf Course Road Extension', 'Manesar Sector 8 Industrial', 'Sohna Road'],
    'Noida': ['Sector 62 IT Hub', 'Greater Noida Expressway', 'Sector 18 Commercial', 'Sector 132 Tech Zone']
  },
  'Karnataka': {
    'Bengaluru': ['Whitefield ITPL Corridor', 'Electronic City Phase 1', 'Koramangala 5th Block', 'Hebbal Outer Ring Road', 'Indiranagar'],
    'Mysuru': ['Hebbal Industrial Area', 'Vijayanagar 2nd Stage', 'Gokulam Tech Zone']
  },
  'Tamil Nadu': {
    'Chennai': ['OMR IT Expressway (Taramani)', 'Guindy Industrial Estate', 'Anna Nagar Commercial', 'Sriperumbudur Auto Hub'],
    'Coimbatore': ['TIDEL Park IT Zone', 'Peelamedu Tech Zone', 'Gandhipuram CBD']
  },
  'Gujarat': {
    'Ahmedabad': ['SG Highway Commercial Belt', 'GIFT City Gandhinagar', 'Prahlad Nagar Tech Zone', 'Sanand Industrial Belt'],
    'Surat': ['Ring Road Diamond Market', 'Adajan Residential', 'Hazira Industrial Zone']
  },
  'West Bengal': {
    'Kolkata': ['Salt Lake Sector V IT Hub', 'New Town Action Area 1', 'Park Street Commercial', 'Rajarhat Expressway']
  }
};

export default function TowerPlacementPage() {
  const { currentRole, profile } = useRoleStore();

  // Active Scope State (Defaults to STATE_1_NATIONAL)
  const [scope, setScope] = useState<ActiveScope>({
    mode: 'STATE_1_NATIONAL',
    country: 'India',
    circle: 'All India',
    district: 'All Districts',
    area: 'All Areas'
  });

  const [budgetCr, setBudgetCr] = useState<number>(10.0);
  const [queryInput, setQueryInput] = useState<string>('Analyze nationwide tower coverage across India');

  const [allCandidates, setAllCandidates] = useState<TowerCandidate[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedCandidate, setSelectedCandidate] = useState<TowerCandidate | null>(null);
  const [isExplainModalOpen, setIsExplainModalOpen] = useState<boolean>(false);
  const [approvedSiteIds, setApprovedSiteIds] = useState<string[]>([]);
  const [selectedLandFilter, setSelectedLandFilter] = useState<string>('ALL');

  // Radius Analysis State
  const [analysisRadiusKm, setAnalysisRadiusKm] = useState<number>(3);
  const [radiusMetrics, setRadiusMetrics] = useState<RadiusAnalysisResult | null>(null);

  // Haversine distance calculator in km
  const calculateHaversineKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // CRITICAL DATA SCOPING RULE: Filter existing towers strictly by active scope
  const scopedTowers = useMemo(() => {
    if (scope.mode === 'STATE_1_NATIONAL' || scope.circle === 'All India') {
      return PAN_INDIA_TOWER_DATASET;
    }

    let list = PAN_INDIA_TOWER_DATASET.filter((t) => {
      if (scope.circle !== 'All India' && t.region && t.region.toLowerCase() !== scope.circle.toLowerCase()) {
        return false;
      }
      if (scope.district !== 'All Districts' && t.district && !t.district.toLowerCase().includes(scope.district.toLowerCase())) {
        return false;
      }
      return true;
    });

    if (scope.mode === 'STATE_3_RADIUS' && scope.lat !== undefined && scope.lon !== undefined && scope.radiusKm) {
      list = list.filter(t => calculateHaversineKm(scope.lat!, scope.lon!, t.latitude, t.longitude) <= scope.radiusKm!);
    }

    return list;
  }, [scope]);

  // CRITICAL DATA SCOPING RULE: Filter candidate sites strictly by active scope
  const scopedCandidates = useMemo(() => {
    if (scope.mode === 'STATE_1_NATIONAL') {
      return []; // No candidate recommendations in National overview
    }

    let list = allCandidates.filter((c) => {
      if (scope.circle !== 'All India' && c.region && c.region.toLowerCase() !== scope.circle.toLowerCase()) {
        return false;
      }
      if (scope.district !== 'All Districts' && c.city && c.city.toLowerCase() !== scope.district.toLowerCase()) {
        return false;
      }
      if (scope.area !== 'All Areas' && c.area && c.area.toLowerCase() !== scope.area.toLowerCase()) {
        return false;
      }
      return true;
    });

    if (selectedLandFilter !== 'ALL') {
      list = list.filter(c => c.landOwnership?.includes(selectedLandFilter));
    }

    if (scope.mode === 'STATE_3_RADIUS' && scope.lat !== undefined && scope.lon !== undefined && scope.radiusKm) {
      list = list.filter(c => calculateHaversineKm(scope.lat!, scope.lon!, c.latitude, c.longitude) <= scope.radiusKm!);
    }

    return list;
  }, [allCandidates, scope, selectedLandFilter]);

  // Scope Metrics Calculation (Recalculated exclusively for active scope)
  const scopeMetrics = useMemo(() => {
    const totalTowers = scopedTowers.length;
    const totalTenants = scopedTowers.reduce((acc, t) => acc + (t.tenancyCount || 2), 0);
    const avgTenancy = totalTowers > 0 ? (totalTenants / totalTowers).toFixed(2) : '0.0';
    const totalTraffic = scopedTowers.reduce((acc, t) => acc + (t.currentTrafficGbps || 10), 0).toFixed(1);

    const towerCos: Record<string, number> = {};
    const mnos: Record<string, number> = {};

    scopedTowers.forEach(t => {
      towerCos[t.towerOwner] = (towerCos[t.towerOwner] || 0) + 1;
      mnos[t.anchorTenant] = (mnos[t.anchorTenant] || 0) + 1;
    });

    return {
      totalTowers,
      avgTenancy,
      totalTrafficGbps: totalTraffic,
      towerCos,
      mnos
    };
  }, [scopedTowers]);

  // Execute Placement AI against current active scope
  const executePlacement = async (targetRegion: Region, targetCity: string, targetArea: string, targetBudget: number) => {
    setIsLoading(true);
    try {
      let res = await fetch(`http://localhost:4000/api/v1/placement/optimize?region=${encodeURIComponent(targetRegion)}&city=${encodeURIComponent(targetCity)}&area=${encodeURIComponent(targetArea)}&budget_cr=${targetBudget}&top_n=5`);
      if (!res.ok) {
        res = await fetch(`http://localhost:8000/api/v1/placement/optimize?region=${encodeURIComponent(targetRegion)}&city=${encodeURIComponent(targetCity)}&area=${encodeURIComponent(targetArea)}&budget_cr=${targetBudget}&top_n=5`);
      }
      const data = await res.json();
      if (data.recommendations && data.recommendations.length > 0) {
        setAllCandidates(data.recommendations);
      } else {
        generateSyntheticCandidates(targetRegion, targetCity, targetArea, targetBudget);
      }
    } catch (err) {
      generateSyntheticCandidates(targetRegion, targetCity, targetArea, targetBudget);
    } finally {
      setIsLoading(false);
    }
  };

  const generateSyntheticCandidates = (reg: Region, cit: string, ar: string, bud: number) => {
    const tag = (ar !== 'All Areas' ? ar : cit !== 'All Cities' ? cit : reg).slice(0, 3).toUpperCase();
    const mockList: TowerCandidate[] = [
      {
        id: `TWR-CAND-${tag}-001`,
        region: reg,
        city: cit !== 'All Cities' ? cit : 'Primary Hub',
        area: ar !== 'All Areas' ? ar : 'High Density Sector',
        latitude: 18.5204 + (Math.random() * 0.02 - 0.01),
        longitude: 73.8567 + (Math.random() * 0.02 - 0.01),
        score: 0.91,
        estimatedCapexInr: 13500000,
        estimatedRoiYears: 2.2,
        coverageImprovementPct: 42.5,
        targetTenants: 3,
        recommendedType: 'Ground Based (GBT)',
        landOwnership: 'Government (State/Central)',
        landLeaseCostPerYearInr: 140000,
        anchorTenantTarget: 'Reliance Jio',
        potentialCoTenants: ['Bharti Airtel', 'Vodafone Idea (Vi)'],
        permitDurationDays: 30,
        dotClearanceStatus: 'PRE_APPROVED',
        shapFactors: [
          { feature: `Subscriber Demand in ${ar !== 'All Areas' ? ar : reg}`, importance: 0.48, direction: 'positive' },
          { feature: 'XGBoost Coverage Gap Gain', importance: 0.36, direction: 'positive' },
          { feature: 'Government Land Lease Clearance', importance: 0.16, direction: 'positive' }
        ]
      },
      {
        id: `TWR-CAND-${tag}-002`,
        region: reg,
        city: cit !== 'All Cities' ? cit : 'Commercial Zone',
        area: ar !== 'All Areas' ? ar : 'Tech Park Phase 1',
        latitude: 18.5204 + (Math.random() * 0.02 - 0.01),
        longitude: 73.8567 + (Math.random() * 0.02 - 0.01),
        score: 0.85,
        estimatedCapexInr: 12000000,
        estimatedRoiYears: 2.6,
        coverageImprovementPct: 35.8,
        targetTenants: 3,
        recommendedType: 'Rooftop (RTT)',
        landOwnership: 'Private Landlord',
        landLeaseCostPerYearInr: 320000,
        anchorTenantTarget: 'Bharti Airtel',
        potentialCoTenants: ['Reliance Jio', 'Vodafone Idea (Vi)'],
        permitDurationDays: 20,
        dotClearanceStatus: 'PRE_APPROVED',
        shapFactors: [
          { feature: `Population Density in ${cit}`, importance: 0.44, direction: 'positive' },
          { feature: 'Data Volume Growth', importance: 0.32, direction: 'positive' }
        ]
      },
      {
        id: `TWR-CAND-${tag}-003`,
        region: reg,
        city: cit !== 'All Cities' ? cit : 'Industrial Belt',
        area: ar !== 'All Areas' ? ar : 'MIDC Sector 2',
        latitude: 19.0760 + (Math.random() * 0.02 - 0.01),
        longitude: 72.8777 + (Math.random() * 0.02 - 0.01),
        score: 0.81,
        estimatedCapexInr: 14000000,
        estimatedRoiYears: 2.9,
        coverageImprovementPct: 30.2,
        targetTenants: 2,
        recommendedType: 'Ground Based (GBT)',
        landOwnership: 'Municipal / ULB',
        landLeaseCostPerYearInr: 180000,
        anchorTenantTarget: 'Vodafone Idea (Vi)',
        potentialCoTenants: ['BSNL Telecom'],
        permitDurationDays: 45,
        dotClearanceStatus: 'REQUIRE_PERMIT',
        shapFactors: [
          { feature: `Industrial Traffic in ${ar}`, importance: 0.39, direction: 'positive' },
          { feature: 'Municipal Permission Delay Risk', importance: -0.14, direction: 'negative' }
        ]
      }
    ];
    setAllCandidates(mockList);
  };

  // Reset to Pan-India STATE_1_NATIONAL
  // Reset to Pan-India STATE_1_NATIONAL
  const handleResetToPanIndia = () => {
    setScope({
      mode: 'STATE_1_NATIONAL',
      country: 'India',
      circle: 'All India',
      district: 'All Districts',
      area: 'All Areas'
    });
    setQueryInput('Analyze nationwide tower coverage across India');
    setSelectedCandidate(null);
  };

  const parseQueryAndRun = (inputStr: string) => {
    let detectedRegion: Region = scope.circle;
    let detectedDistrict: string = scope.district;
    let detectedBudget = budgetCr;

    for (const circle of Object.keys(LOCATION_DATA)) {
      if (inputStr.toLowerCase().includes(circle.toLowerCase())) {
        detectedRegion = circle as Region;
        break;
      }
    }

    const budgetMatch = inputStr.match(/(\d+(\.\d+)?)\s*(cr|crore)/i);
    if (budgetMatch) {
      detectedBudget = parseFloat(budgetMatch[1]);
    }

    handleSelectAreaScope(detectedRegion, detectedDistrict, 'All Areas');
    setBudgetCr(detectedBudget);
  };

  // Trigger STATE_2_AREA
  const handleSelectAreaScope = (newCircle: Region, newDistrict: string = 'All Districts', newArea: string = 'All Areas') => {
    setScope({
      mode: 'STATE_2_AREA',
      country: 'India',
      circle: newCircle,
      district: newDistrict,
      area: newArea
    });

    const scopeLabel = newArea !== 'All Areas' ? newArea : newDistrict !== 'All Districts' ? `${newDistrict}, ${newCircle}` : `${newCircle} Circle`;
    setQueryInput(`Recommend 5 towers in ${scopeLabel} under ₹${budgetCr}Cr`);
    executePlacement(newCircle, newDistrict, newArea, budgetCr);
  };

  // Trigger STATE_3_RADIUS
  const handleSelectRadiusScope = (lat: number, lon: number, radiusKm: number) => {
    setScope(prev => ({
      ...prev,
      mode: 'STATE_3_RADIUS',
      lat,
      lon,
      radiusKm
    }));
  };

  const toggleApprove = (id: string) => {
    if (approvedSiteIds.includes(id)) {
      setApprovedSiteIds(approvedSiteIds.filter(item => item !== id));
    } else {
      setApprovedSiteIds([...approvedSiteIds, id]);
    }
  };

  const availableCities = scope.circle !== 'All India' && LOCATION_DATA[scope.circle] ? Object.keys(LOCATION_DATA[scope.circle]) : [];
  const availableAreas = scope.circle !== 'All India' && scope.district !== 'All Districts' && LOCATION_DATA[scope.circle]?.[scope.district] ? LOCATION_DATA[scope.circle][scope.district] : [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header & Active Scope Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={scope.mode === 'STATE_1_NATIONAL' ? 'cyan' : scope.mode === 'STATE_2_AREA' ? 'indigo' : 'emerald'}>
              {scope.mode === 'STATE_1_NATIONAL' ? 'State 1: National View' : scope.mode === 'STATE_2_AREA' ? 'State 2: Area View' : 'State 3: Radius View'}
            </Badge>
            <span className="bg-slate-800 text-cyan-300 border border-slate-700 text-xs px-2.5 py-0.5 rounded-full font-semibold">
              Role: {profile.title}
            </span>
            {currentRole === 'REGULATORY_COMPLIANCE' && (
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs px-2 py-0.5 rounded-full font-medium">
                DoT SACFA Clearance Mode
              </span>
            )}
            {currentRole === 'ENERGY_ESG_MANAGER' && (
              <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs px-2 py-0.5 rounded-full font-medium">
                Solar Grid Feasibility Mode
              </span>
            )}
            {currentRole === 'FIELD_OPERATIONS' && (
              <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs px-2 py-0.5 rounded-full font-medium">
                Site Access & O&M Logistics
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">Pan-India Telecom GIS & AI Decision Support</h1>
          <p className="text-xs text-slate-400 mt-1">
            Hierarchy: <strong className="text-slate-200">India ➔ Telecom Circle ➔ District ➔ Location ➔ Radius</strong> • Isolated Analytical Scope
          </p>
        </div>

        {/* Action Controls & Reset Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* RESET TO PAN-INDIA BUTTON */}
          <button
            onClick={handleResetToPanIndia}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-all shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Reset to Pan-India 🌐</span>
          </button>

          {/* Circle Selector */}
          <div className="flex items-center bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 space-x-1.5">
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <select
              value={scope.circle}
              onChange={(e) => {
                const r = e.target.value as Region;
                if (r === 'All India') {
                  handleResetToPanIndia();
                } else {
                  handleSelectAreaScope(r);
                }
              }}
              className="bg-transparent text-slate-200 text-xs font-bold focus:outline-none cursor-pointer"
            >
              <option value="All India" className="bg-slate-900 text-white">🌐 All India (National View)</option>
              {Object.keys(LOCATION_DATA).map((c) => (
                <option key={c} value={c} className="bg-slate-900 text-white">
                  {c} Circle
                </option>
              ))}
            </select>
          </div>

          {/* District Select if Circle is active */}
          {scope.circle !== 'All India' && (
            <div className="flex items-center bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 space-x-1.5">
              <Building2 className="w-3.5 h-3.5 text-indigo-400" />
              <select
                value={scope.district}
                onChange={(e) => handleSelectAreaScope(scope.circle, e.target.value)}
                className="bg-transparent text-slate-200 text-xs font-semibold focus:outline-none cursor-pointer"
              >
                <option value="All Districts" className="bg-slate-900 text-white">All Districts</option>
                {availableCities.map((c) => (
                  <option key={c} value={c} className="bg-slate-900 text-white">
                    {c} District
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Budget Input */}
          <div className="flex items-center bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 space-x-1.5 text-xs">
            <span className="text-slate-400 font-medium">CAPEX:</span>
            <input
              type="number"
              value={budgetCr}
              onChange={(e) => {
                const val = parseFloat(e.target.value) || 1.0;
                setBudgetCr(val);
                if (scope.circle !== 'All India') executePlacement(scope.circle, scope.district, scope.area, val);
              }}
              className="w-14 bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-white font-mono text-xs focus:border-cyan-500 outline-none"
              step="0.5"
            />
            <span className="text-slate-300 font-bold">Cr</span>
          </div>
        </div>
      </div>

      {/* VISIBLE ACTIVE SCOPE BREADCRUMB */}
      <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 px-4 py-2.5 rounded-2xl shadow-md text-xs">
        <div className="flex items-center space-x-2 text-slate-300 font-medium">
          <span className="text-slate-500 uppercase font-semibold text-[10px]">Active Scope:</span>
          <button onClick={handleResetToPanIndia} className="hover:text-cyan-400 transition-colors flex items-center gap-1 font-bold">
            <Globe className="w-3.5 h-3.5 text-cyan-400" /> India
          </button>

          {scope.circle !== 'All India' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <button onClick={() => handleSelectAreaScope(scope.circle)} className="hover:text-cyan-400 transition-colors font-bold text-cyan-300">
                {scope.circle} Circle
              </button>
            </>
          )}

          {scope.district !== 'All Districts' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <span className="font-bold text-indigo-300">{scope.district} District</span>
            </>
          )}

          {scope.mode === 'STATE_3_RADIUS' && scope.radiusKm && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <span className="font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                {scope.radiusKm} km Radius Analysis
              </span>
            </>
          )}
        </div>

        <div className="text-slate-400 text-[11px]">
          Scoped Towers: <strong className="text-white font-mono">{scopeMetrics.totalTowers}</strong> • Scoped Traffic: <strong className="text-emerald-400 font-mono">{scopeMetrics.totalTrafficGbps} Gbps</strong>
        </div>
      </div>

      {/* Query Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          parseQueryAndRun(queryInput);
        }}
        className="bg-slate-900 border border-slate-800 p-2.5 rounded-2xl flex items-center space-x-3 shadow-lg"
      >
        <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-xl">
          <Sparkles className="w-5 h-5" />
        </div>
        <input
          type="text"
          value={queryInput}
          onChange={(e) => setQueryInput(e.target.value)}
          placeholder="e.g. Recommend 5 towers in Pune District under ₹10Cr..."
          className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 outline-none"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl transition-all flex items-center space-x-2 shadow-md shadow-cyan-500/20 active:scale-95"
        >
          <span>{isLoading ? 'Running Scoped ML...' : 'Run Placement AI'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {/* Scoped Analytics Dashboard Ticker (Recalculated STRICTLY for Active Scope) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label={scope.mode === 'STATE_1_NATIONAL' ? 'Pan-India Towers' : `Towers in ${scope.circle}`}
          value={scopeMetrics.totalTowers}
          subtext={scope.mode === 'STATE_1_NATIONAL' ? '22 Circles Coverage' : 'Strictly Scoped'}
          icon={<Radio className="w-5 h-5 text-cyan-400" />}
        />
        <StatCard
          label="Scoped Tenancy Ratio"
          value={`${scopeMetrics.avgTenancy}x`}
          subtext="Sharing Leverage"
          icon={<TrendingUp className="w-5 h-5 text-emerald-400" />}
        />
        <StatCard
          label="Scoped Traffic Load"
          value={`${scopeMetrics.totalTrafficGbps} Gbps`}
          subtext="Active Capacity"
          icon={<Activity className="w-5 h-5 text-amber-400" />}
        />
        <StatCard
          label="Scoped Candidates"
          value={scopedCandidates.length}
          subtext="ML Ranked Sites"
          icon={<Brain className="w-5 h-5 text-indigo-400" />}
        />
      </div>

      {/* Main Split: Central Interactive GIS Map + Scoped Candidate Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Central GIS Map View */}
        <div className="lg:col-span-2 space-y-4">
          <Card
            title={`Pan-India Telecom GIS & Decision Canvas (${scope.circle})`}
            subtitle="Default VIEW: All India map • Default SCOPE: Selected Area/Radius"
          >
            <GeospatialMap
              candidates={scopedCandidates}
              existingTowers={scopedTowers}
              region={scope.circle}
              selectedCandidateId={selectedCandidate?.id}
              selectedRadiusKm={analysisRadiusKm}
              onRadiusChange={(r) => {
                setAnalysisRadiusKm(r);
                if (scope.lat && scope.lon) handleSelectRadiusScope(scope.lat, scope.lon, r);
              }}
              onRadiusAnalysisUpdate={(res) => setRadiusMetrics(res)}
              onSelectCandidate={(cand) => setSelectedCandidate(cand)}
              onSelectExistingTower={(twr) => {
                handleSelectRadiusScope(twr.latitude, twr.longitude, analysisRadiusKm);
              }}
            />
          </Card>
        </div>

        {/* Right: Candidate Site Ranking Cards */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
              {scope.mode === 'STATE_1_NATIONAL' ? 'Select Area to View AI Candidates' : `Scoped AI Candidates (${scopedCandidates.length})`}
            </h2>
            <span className="text-xs text-emerald-400 font-mono">Approved: {approvedSiteIds.length}</span>
          </div>

          {scope.mode === 'STATE_1_NATIONAL' ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-3 text-xs">
              <Globe className="w-8 h-8 text-cyan-400 mx-auto animate-pulse" />
              <div className="font-bold text-white text-sm">State 1: National View Active</div>
              <p className="text-slate-400 max-w-xs mx-auto leading-relaxed">
                The map displays nationwide telecom infrastructure across India. Select a Telecom Circle, City, or click any location on the map to switch to State 2 Area Analysis.
              </p>
              <button
                onClick={() => handleSelectAreaScope('Maharashtra', 'Pune')}
                className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-indigo-600 text-white rounded-xl font-bold shadow-md"
              >
                Drill Down to Maharashtra Scope ➔
              </button>
            </div>
          ) : (
            <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1">
              {scopedCandidates.map((cand, idx) => {
                const isApproved = approvedSiteIds.includes(cand.id);
                const isSelected = selectedCandidate?.id === cand.id;

                return (
                  <div
                    key={cand.id}
                    onClick={() => setSelectedCandidate(cand)}
                    className={`bg-slate-900 border rounded-2xl p-4 transition-all cursor-pointer space-y-3 ${
                      isSelected ? 'border-cyan-500 bg-cyan-950/20 shadow-lg shadow-cyan-500/10' : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-black text-cyan-400 font-mono">#{idx + 1}</span>
                          <h3 className="text-sm font-bold text-white">{cand.id}</h3>
                          <Badge variant={(cand.score || 0.85) > 0.8 ? 'emerald' : 'amber'}>
                            Score: {cand.score || 0.85}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{cand.recommendedType} • {cand.landOwnership}</p>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleApprove(cand.id);
                        }}
                        className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                          isApproved
                            ? 'bg-emerald-500 text-slate-950 border border-emerald-400 shadow-md shadow-emerald-500/20'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                        }`}
                      >
                        {isApproved ? 'Approved ✓' : 'Approve Site'}
                      </button>
                    </div>

                    {/* Financial, Land Lease & MNO Tenancy Stats */}
                    <div className="grid grid-cols-3 gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 text-center">
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-semibold">CAPEX</div>
                        <div className="text-xs font-bold text-white font-mono">₹{((cand.estimatedCapexInr || 24000000) / 10000000).toFixed(2)} Cr</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-semibold">Land Lease</div>
                        <div className="text-xs font-bold text-amber-400 font-mono">₹{((cand.landLeaseCostPerYearInr || 180000)/1000).toFixed(0)}k/yr</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-semibold">Anchor MNO</div>
                        <div className="text-xs font-bold text-cyan-400 font-mono">{cand.anchorTenantTarget || 'Jio'}</div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        DoT Permit: <strong className="text-slate-200">{cand.permitDurationDays || 30} Days</strong>
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCandidate(cand);
                          setIsExplainModalOpen(true);
                        }}
                        className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center space-x-1"
                      >
                        <Brain className="w-3.5 h-3.5" />
                        <span>Why this site?</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* SHAP Explainability Modal */}
      {selectedCandidate && (
        <ExplainabilityModal
          isOpen={isExplainModalOpen}
          onClose={() => setIsExplainModalOpen(false)}
          title={`Tower Candidate Site ${selectedCandidate.id} (${selectedCandidate.region})`}
          itemCode={selectedCandidate.id}
          shapFactors={selectedCandidate.shapFactors}
          naturalLanguageSummary={`AI score of ${selectedCandidate.score} derived from subscriber demand in ${selectedCandidate.region}, estimated +${selectedCandidate.coverageImprovementPct}% coverage gain on ${selectedCandidate.landOwnership} with ${selectedCandidate.anchorTenantTarget} anchor tenancy.`}
        />
      )}
    </div>
  );
}
