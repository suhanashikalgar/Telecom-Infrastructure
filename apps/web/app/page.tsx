'use client';

import React from 'react';
import Link from 'next/link';
import { StatCard, Card, Badge } from '@towermind/ui';
import { GeospatialMap } from '../components/GeospatialMap';
import { useRoleStore } from '../store/useRoleStore';
import {
  Radio,
  MapPin,
  Wrench,
  Zap,
  TrendingUp,
  Brain,
  ShieldCheck,
  ArrowUpRight,
  AlertTriangle,
  Award,
  Sparkles,
  CheckCircle2,
  Clock,
  Briefcase,
  FileText,
  Activity,
  Layers,
  Flame,
  BatteryCharging
} from 'lucide-react';

export default function ExecutiveOverviewPage() {
  const { currentRole, profile } = useRoleStore();

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Dynamic Role-Aware Command Center Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/70 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={profile.badgeVariant}>
              Active Role: {profile.title}
            </Badge>
            <span className="text-xs text-slate-400 font-medium">
              • {profile.department}
            </span>
            <span className="text-xs bg-slate-800 text-cyan-400 px-2 py-0.5 rounded-full border border-slate-700 font-mono">
              Role-Tailored View
            </span>
          </div>

          <h1 className="text-2xl lg:text-3xl font-black text-white tracking-tight flex items-center gap-3">
            {currentRole === 'NETWORK_PLANNER' && 'RF Network Planning & GIS Site Selection Hub'}
            {currentRole === 'FIELD_OPERATIONS' && 'Field Operations & Real-Time Telemetry Command Center'}
            {currentRole === 'ENERGY_ESG_MANAGER' && 'Energy Infrastructure & ESG Decarbonization Hub'}
            {currentRole === 'EXECUTIVE_CXO' && 'TowerMind Portfolio Intelligence & Strategic AI Hub'}
            {currentRole === 'REGULATORY_COMPLIANCE' && 'DoT & TRAI Regulatory Affairs & Compliance Portal'}
            {currentRole === 'SPECTRUM_MANAGER' && 'Spectrum Strategy & Bandwidth Allocation Center'}
          </h1>

          <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
            {profile.description}
          </p>

          {/* Quick AI Search Prompt Bar Pre-Tuned to Current Role */}
          <div className="pt-2">
            <Link
              href={
                currentRole === 'FIELD_OPERATIONS'
                  ? '/agents?query=Analyze%20critical%20telemetry%20deviations%20and%20auto-work%20order%20status%20for%20Maharashtra'
                  : currentRole === 'ENERGY_ESG_MANAGER'
                  ? '/agents?query=Project%2010-year%20diesel%20savings%20and%20solar%20payback%20timeline'
                  : currentRole === 'REGULATORY_COMPLIANCE'
                  ? '/agents?query=Verify%20DoT%202013%20EMR%20radiation%20norms%20and%20SACFA%20clearance'
                  : currentRole === 'SPECTRUM_MANAGER'
                  ? '/agents?query=Recommend%20dynamic%20spectrum%20sharing%20allocation%20between%201800MHz%20and%203500MHz'
                  : '/agents?query=Recommend%205%20towers%20in%20Maharashtra%20under%20%E2%82%B98Cr'
              }
              className="inline-flex items-center justify-between w-full max-w-2xl bg-slate-950/80 border border-slate-700/80 hover:border-cyan-500/80 px-4 py-3 rounded-xl text-sm text-slate-300 transition-all shadow-inner group"
            >
              <div className="flex items-center space-x-3">
                <Brain className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform shrink-0" />
                <span className="text-slate-200 truncate">
                  {currentRole === 'FIELD_OPERATIONS' && '"Analyze critical telemetry deviations & auto-WO queue..."'}
                  {currentRole === 'ENERGY_ESG_MANAGER' && '"Project 10-year diesel savings & solar payback timeline..."'}
                  {currentRole === 'REGULATORY_COMPLIANCE' && '"Verify DoT 2013 EMR radiation norms (0.45 W/m²) & SACFA..."'}
                  {currentRole === 'SPECTRUM_MANAGER' && '"Optimize 4G/5G Dynamic Spectrum Sharing for 1800MHz band..."'}
                  {currentRole === 'NETWORK_PLANNER' && '"Recommend 5 towers in Maharashtra under ₹8Cr..."'}
                  {currentRole === 'EXECUTIVE_CXO' && '"Summarize national portfolio EBITDA & AI vs Legacy gains..."'}
                </span>
              </div>
              <span className="bg-cyan-500/20 text-cyan-300 px-3 py-1 rounded-lg text-xs font-medium border border-cyan-500/30 flex items-center gap-1 shrink-0 ml-2">
                Ask LangGraph <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Dynamic Role Priority KPIs (4 Specific KPIs for Active Role) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {profile.operationalKpis.map((kpi, idx) => (
          <StatCard
            key={idx}
            label={kpi.label}
            value={kpi.value}
            trend={kpi.trend}
            trendValue={kpi.trendValue}
            subtext={kpi.subtext}
            icon={
              idx === 0 ? <Radio className="w-5 h-5 text-cyan-400" /> :
              idx === 1 ? <TrendingUp className="w-5 h-5 text-emerald-400" /> :
              idx === 2 ? <Zap className="w-5 h-5 text-amber-400" /> :
              <Wrench className="w-5 h-5 text-rose-400" />
            }
          />
        ))}
      </div>

      {/* Role-Specific Action & Urgency Center */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Role Priority Actions: {profile.title}
              </h2>
              <p className="text-xs text-slate-400">
                Actionable operational signals customized for your operational department
              </p>
            </div>
          </div>
          <Link
            href={profile.recommendedPath}
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 bg-slate-800 hover:bg-slate-750 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
          >
            Open Primary Workspace: {profile.primaryModule} <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 1. FIELD OPERATIONS ROLE ACTIONS */}
        {currentRole === 'FIELD_OPERATIONS' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-rose-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-rose-400 animate-pulse" /> Critical Alert: TWR_MUM_URB_001
                </span>
                <span className="bg-rose-500/20 text-rose-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">RUL: 2 Days</span>
              </div>
              <p className="text-xs text-slate-300">
                SMPS Power Unit temperature spike at <strong>48.2°C</strong> (Z-Score: 2.85). Overheat threshold breached.
              </p>
              <div className="pt-2 flex items-center justify-between text-[11px]">
                <span className="text-amber-400 font-mono">WO-MUM_URB_001-0917</span>
                <Link
                  href="/planners/maintenance?towerId=TWR_MUM_URB_001"
                  className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/30 rounded-lg font-semibold"
                >
                  Inspect Telemetry & Dispatch →
                </Link>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400" /> High Risk: TWR_DEL_URB_018
                </span>
                <span className="bg-amber-500/20 text-amber-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">RUL: 6 Days</span>
              </div>
              <p className="text-xs text-slate-300">
                Diesel Generator Alternator vibration exceeded <strong>2.64 Hz</strong>. Bearing degradation detected.
              </p>
              <div className="pt-2 flex items-center justify-between text-[11px]">
                <span className="text-amber-400 font-mono">WO-DEL_URB_018-0922</span>
                <Link
                  href="/planners/maintenance?towerId=TWR_DEL_URB_018"
                  className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/30 rounded-lg font-semibold"
                >
                  Inspect Telemetry →
                </Link>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> 500-Tower Fleet Telemetry
                </span>
                <p className="text-xs text-slate-300 mt-1">
                  <strong>486 of 500 towers</strong> operating within optimal thermal and voltage tolerances. Auto OSS/BSS queue active.
                </p>
              </div>
              <Link
                href="/planners/maintenance"
                className="w-full text-center px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
              >
                View 500-Tower Health Grid
              </Link>
            </div>
          </div>
        )}

        {/* 2. NETWORK PLANNER ROLE ACTIONS */}
        {currentRole === 'NETWORK_PLANNER' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-cyan-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-cyan-400" /> Mumbai BKC Tech Corridor
                </span>
                <span className="bg-cyan-500/20 text-cyan-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">Demand: 91%</span>
              </div>
              <p className="text-xs text-slate-300">
                Peak CDR subscriber density: <strong>4,200 users/km²</strong>. High coverage gap identified along BKC Main Ave.
              </p>
              <div className="pt-2 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Anchor: Reliance Jio</span>
                <Link
                  href="/planners/tower-placement"
                  className="px-2.5 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-500/30 rounded-lg font-semibold"
                >
                  Deploy Candidate Site →
                </Link>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-400" /> Pune Hinjewadi IT Park
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">Demand: 87%</span>
              </div>
              <p className="text-xs text-slate-300">
                DBSCAN cluster (14 cell towers). Projected 10-year NPV: <strong>₹4.20 Cr</strong> with 3x tenancy multiplier.
              </p>
              <div className="pt-2 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Anchor: Bharti Airtel</span>
                <Link
                  href="/planners/tower-placement"
                  className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-500/30 rounded-lg font-semibold"
                >
                  View Candidate Score →
                </Link>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-amber-400" /> Pan-India 500 Inventory
                </span>
                <p className="text-xs text-slate-300 mt-1">
                  Average Tenancy at <strong>2.25x</strong> across 22 telecom circles. 142 new target candidate locations modeled.
                </p>
              </div>
              <Link
                href="/planners/tower-placement"
                className="w-full text-center px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
              >
                Launch National GIS Map (Mod 1)
              </Link>
            </div>
          </div>
        )}

        {/* 3. ENERGY & ESG MANAGER ROLE ACTIONS */}
        {currentRole === 'ENERGY_ESG_MANAGER' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" /> Diesel Fleet Retrofit
                </span>
                <span className="bg-amber-500/20 text-amber-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">OPEX: -36.9%</span>
              </div>
              <p className="text-xs text-slate-300">
                Converting 500 sites from 100% Diesel to <strong>Solar-Hybrid</strong> saves ₹15.7 Cr annually with a 3.2-year payback.
              </p>
              <div className="pt-2 flex items-center justify-between text-[11px]">
                <span className="text-emerald-400 font-semibold">1,420 Tons CO₂ Saved</span>
                <Link
                  href="/planners/energy"
                  className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/30 rounded-lg font-semibold"
                >
                  Run Solar Simulator →
                </Link>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <BatteryCharging className="w-4 h-4 text-emerald-400" /> Lithium-Ion Battery Life
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">SOH: 94.2%</span>
              </div>
              <p className="text-xs text-slate-300">
                Peak load shifting to LiFePO4 battery banks during grid outages avoids <strong>434,000 Litres</strong> of monthly diesel burn.
              </p>
              <div className="pt-2 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Deep Cycling Active</span>
                <Link
                  href="/planners/energy"
                  className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-500/30 rounded-lg font-semibold"
                >
                  View 5Y Curve →
                </Link>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" /> ESG Decarbonization Mandate
                </span>
                <p className="text-xs text-slate-300 mt-1">
                  On track to meet National Green Telecom Policy targets with <strong>75.0% solar penetration</strong> by Q4.
                </p>
              </div>
              <Link
                href="/planners/energy"
                className="w-full text-center px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
              >
                Access Energy Forecaster (Mod 3)
              </Link>
            </div>
          </div>
        )}

        {/* 4. EXECUTIVE / CXO ROLE ACTIONS */}
        {currentRole === 'EXECUTIVE_CXO' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-indigo-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-indigo-400" /> System Superiority Proofs
                </span>
                <span className="bg-indigo-500/20 text-indigo-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">CAPEX: -34.2%</span>
              </div>
              <p className="text-xs text-slate-300">
                Empirical dataset evaluation confirms TowerMind reduces planning cycle from <strong>45 days to 1.8 seconds</strong> while dropping downtime by 92.2%.
              </p>
              <div className="pt-2 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">94.8% ML R² Score</span>
                <Link
                  href="/results-analysis"
                  className="px-2.5 py-1 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-500/30 rounded-lg font-semibold"
                >
                  View Benchmark Matrix →
                </Link>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-400" /> EBITDA Margin Expansion
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">+480 bps</span>
              </div>
              <p className="text-xs text-slate-300">
                Annual enterprise OPEX savings of <strong>₹580 Cr</strong> achieved via AI-driven solar conversions and proactive maintenance.
              </p>
              <div className="pt-2 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">2.25x Tenancy Target</span>
                <Link
                  href="/results-analysis"
                  className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-500/30 rounded-lg font-semibold"
                >
                  Review Circle Breakdown →
                </Link>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Brain className="w-4 h-4 text-amber-400" /> 9 LangGraph Agents
                </span>
                <p className="text-xs text-slate-300 mt-1">
                  Full multi-agent reasoning coordinating planning, spectrum, energy, failure prediction, and DoT compliance in real time.
                </p>
              </div>
              <Link
                href="/agents"
                className="w-full text-center px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
              >
                Inspect Agent Reasoning Engine
              </Link>
            </div>
          </div>
        )}

        {/* 5. REGULATORY COMPLIANCE ROLE ACTIONS */}
        {currentRole === 'REGULATORY_COMPLIANCE' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> DoT 2013 Radiation Standards
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">100% Pass</span>
              </div>
              <p className="text-xs text-slate-300">
                All 500 towers operate strictly below the <strong>0.45 W/m²</strong> limit (1/10th of ICNIRP norm). Zero penalty liability.
              </p>
              <div className="pt-2 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">DoT Circular 800-15</span>
                <Link
                  href="/agents"
                  className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-500/30 rounded-lg font-semibold"
                >
                  View DoT RAG Citation →
                </Link>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-cyan-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-cyan-400" /> SACFA & Aviation Approvals
                </span>
                <span className="bg-cyan-500/20 text-cyan-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">488 / 500</span>
              </div>
              <p className="text-xs text-slate-300">
                Standing Advisory Committee on Radio Frequency Allocation clearances active. 12 pending airport buffer reviews.
              </p>
              <div className="pt-2 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Airport Authority Clean</span>
                <Link
                  href="/planners/tower-placement"
                  className="px-2.5 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-500/30 rounded-lg font-semibold"
                >
                  Inspect Site Clearances →
                </Link>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-400" /> ICRA Rating Methodology
                </span>
                <p className="text-xs text-slate-300 mt-1">
                  Higher tenancy ratio of 2.25x maintains AA+ credit rating by maximizing operating leverage across operators.
                </p>
              </div>
              <Link
                href="/agents"
                className="w-full text-center px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
              >
                Access Compliance Knowledge Base
              </Link>
            </div>
          </div>
        )}

        {/* 6. SPECTRUM MANAGER ROLE ACTIONS */}
        {currentRole === 'SPECTRUM_MANAGER' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-indigo-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-indigo-400" /> 1800MHz Band Congestion Alert
                </span>
                <span className="bg-rose-500/20 text-rose-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">88.0% Load</span>
              </div>
              <p className="text-xs text-slate-300">
                Peak hour congestion predicted in Maharashtra Circle. Dynamic Bandwidth Reallocation recommended.
              </p>
              <div className="pt-2 flex items-center justify-between text-[11px]">
                <span className="text-cyan-400 font-semibold">+28.5% QoS Gain</span>
                <Link
                  href="/planners/spectrum"
                  className="px-2.5 py-1 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-500/30 rounded-lg font-semibold"
                >
                  Trigger 1800MHz Rebalance →
                </Link>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-cyan-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Radio className="w-4 h-4 text-cyan-400" /> 4G/5G Dynamic Spectrum Sharing (DSS)
                </span>
                <span className="bg-cyan-500/20 text-cyan-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">3500MHz (5G)</span>
              </div>
              <p className="text-xs text-slate-300">
                100MHz 5G NR carrier aggregation active across primary hubs, achieving <strong>2.08x throughput</strong>.
              </p>
              <div className="pt-2 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Carrier Aggregation Ready</span>
                <Link
                  href="/planners/spectrum"
                  className="px-2.5 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-500/30 rounded-lg font-semibold"
                >
                  Configure DSS →
                </Link>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> 700MHz Deep Indoor Band
                </span>
                <p className="text-xs text-slate-300 mt-1">
                  Optimal 66% utilization maintaining robust building penetration for Tier-1 metropolitan areas.
                </p>
              </div>
              <Link
                href="/planners/spectrum"
                className="w-full text-center px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
              >
                Access Spectrum Optimizer (Mod 4)
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Result Analysis & System Superiority Banner Card */}
      <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-indigo-950/40 border border-amber-500/30 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-2xl border border-amber-500/20">
            <Award className="w-6 h-6 animate-bounce" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-white">System Result Analysis & Accuracy Benchmarking</h3>
              <Badge variant="amber">94.8% ML Accuracy</Badge>
              <Badge variant="emerald">+34.2% CAPEX Gain</Badge>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Discover why TowerMind outperforms currently running legacy static heuristics and traditional cell planning systems across all 22 Telecom Circles using empirical dataset evaluation.
            </p>
          </div>
        </div>

        <Link
          href="/results-analysis"
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2.5 rounded-xl font-bold text-xs transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2"
        >
          <span>View Result Analysis & AI vs Legacy</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Main Grid: Interactive Map + Module Fast Access Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Geospatial Map Overview */}
        <div className="lg:col-span-2 space-y-4">
          <Card
            title="Pan-India Telecom Infrastructure Inventory & Candidate Hotspots"
            subtitle="Geospatial distribution across all 500 towers in 22 telecom circles"
            headerAction={
              <Link href="/planners/tower-placement" className="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-semibold">
                Open Full GIS Map <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            }
          >
            <GeospatialMap
              candidates={[
                {
                  id: 'TWR-CAND-MAH-001',
                  region: 'Maharashtra',
                  latitude: 18.5204,
                  longitude: 73.8567,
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
                  shapFactors: []
                },
                {
                  id: 'TWR-CAND-DEL-002',
                  region: 'Delhi-NCR',
                  latitude: 28.6139,
                  longitude: 77.2090,
                  score: 0.88,
                  estimatedCapexInr: 12000000,
                  estimatedRoiYears: 2.6,
                  coverageImprovementPct: 36.8,
                  targetTenants: 3,
                  recommendedType: 'Rooftop (RTT)',
                  landOwnership: 'Municipal / ULB',
                  landLeaseCostPerYearInr: 180000,
                  anchorTenantTarget: 'Bharti Airtel',
                  potentialCoTenants: ['Reliance Jio', 'Vodafone Idea (Vi)'],
                  permitDurationDays: 20,
                  dotClearanceStatus: 'PRE_APPROVED',
                  shapFactors: []
                }
              ]}
            />
          </Card>
        </div>

        {/* Module Fast Navigation Cards */}
        <div className="space-y-4">
          <Card title="Core Execution Modules">
            <div className="space-y-3">
              {/* Module 1 */}
              <Link href="/planners/tower-placement" className="block p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-all group">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white group-hover:text-cyan-400 transition-colors">Tower Placement Optimization</div>
                      <div className="text-xs text-slate-400">DBSCAN + XGBoost Hotspot Analysis (Mod 1)</div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                </div>
              </Link>

              {/* Module 2 */}
              <Link href="/planners/maintenance" className="block p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-rose-500/50 transition-all group">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400">
                      <Wrench className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white group-hover:text-rose-400 transition-colors">Predictive Maintenance & Telemetry</div>
                      <div className="text-xs text-slate-400">500-Tower Health + LSTM RUL (Mod 2)</div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-rose-400 transition-colors" />
                </div>
              </Link>

              {/* Module 3 */}
              <Link href="/planners/energy" className="block p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500/50 transition-all group">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white group-hover:text-amber-400 transition-colors">5-10Y Energy Forecasting</div>
                      <div className="text-xs text-slate-400">LSTM-Attention + Solar Hybrid ROI (Mod 3)</div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transition-colors" />
                </div>
              </Link>

              {/* Module 4 */}
              <Link href="/planners/spectrum" className="block p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/50 transition-all group">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white group-hover:text-indigo-400 transition-colors">Spectrum Management</div>
                      <div className="text-xs text-slate-400">Congestion & Bandwidth Sharing (Mod 4)</div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition-colors" />
                </div>
              </Link>

              {/* Module 5 & 6 */}
              <Link href="/agents" className="block p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-all group">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                      <Brain className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white group-hover:text-cyan-400 transition-colors">LangGraph AI Workbench & RAG</div>
                      <div className="text-xs text-slate-400">9 Agents + DoT/TRAI Vector Store (Mod 5 & 6)</div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                </div>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
