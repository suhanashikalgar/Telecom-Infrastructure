'use client';

import { create } from 'zustand';
import { UserRole, UserRoleProfile } from '@towermind/types';

export const ROLE_PROFILES: Record<UserRole, UserRoleProfile> = {
  NETWORK_PLANNER: {
    id: 'NETWORK_PLANNER',
    title: 'Network Planning Engineer',
    subtitle: 'RF Engineering & GIS Tower Placement',
    department: 'Radio Access Network (RAN) Planning',
    badgeVariant: 'cyan',
    primaryModule: 'Tower Placement (Mod 1)',
    recommendedPath: '/planners/tower-placement',
    description: 'Optimizes tower site selection across 22 telecom circles using DBSCAN clustering, XGBoost coverage gap modeling, and CAPEX/ROI optimization.',
    permissions: [
      'Simulate GIS Site Placement',
      'Approve Candidate Sites',
      'Configure Budget & Tenancy Multipliers',
      'Export RF Coverage GeoJSON',
      'Access 500 Pan-India Tower Database'
    ],
    operationalKpis: [
      { label: 'Planned Expansions', value: '142 Sites', trend: 'up', trendValue: '+18 This Qtr', subtext: '22 Telecom Circles' },
      { label: 'Avg Tenancy Multiplier', value: '2.25x', trend: 'up', trendValue: '+0.15x target', subtext: 'Anchor: Jio/Airtel' },
      { label: 'Coverage Gap Index', value: '88.4%', trend: 'up', trendValue: '+6.2% Gain', subtext: 'XGBoost Predicted' },
      { label: 'CAPEX Efficiency', value: '34.2%', trend: 'down', trendValue: 'Savings vs Legacy', subtext: '₹1.35 Cr / site avg' }
    ]
  },
  FIELD_OPERATIONS: {
    id: 'FIELD_OPERATIONS',
    title: 'Field Operations & Maintenance Lead',
    subtitle: 'Site Telemetry, Component Health & Auto Work Orders',
    department: 'Operations & Maintenance (O&M)',
    badgeVariant: 'rose',
    primaryModule: 'Predictive Maintenance (Mod 2)',
    recommendedPath: '/planners/maintenance',
    description: 'Monitors real-time telemetry across 500 towers, detects Z-score thermal/vibration anomalies, predicts component RUL, and dispatches automated OSS/BSS work orders.',
    permissions: [
      'Live Sensor Telemetry Stream Access',
      'Dispatch Field Maintenance Crews',
      'Authorize OSS/BSS Work Orders',
      'Inspect SHAP Anomaly Explanations',
      'Acknowledge Critical Site Alarms'
    ],
    operationalKpis: [
      { label: 'Active Critical Alerts', value: '14 Sites', trend: 'down', trendValue: 'Auto WO Generated', subtext: 'SMPS / Alternator' },
      { label: 'Avg Remaining Useful Life', value: '34.8 Days', trend: 'up', trendValue: '+4.2d Lead Notice', subtext: 'LSTM-Time Series' },
      { label: 'Mean Time to Repair (MTTR)', value: '3.2 Hours', trend: 'down', trendValue: '-58% vs Legacy', subtext: 'Rapid Crew Dispatch' },
      { label: 'Unscheduled Outage Rate', value: '0.08%', trend: 'down', trendValue: '92.2% Down-Time Drop', subtext: 'Preventative Action' }
    ]
  },
  ENERGY_ESG_MANAGER: {
    id: 'ENERGY_ESG_MANAGER',
    title: 'Energy Infrastructure & ESG Lead',
    subtitle: 'Diesel OPEX Reduction & Solar-Hybrid Transition',
    department: 'Energy Infrastructure & ESG Sustainability',
    badgeVariant: 'amber',
    primaryModule: '5-10Y Energy Forecast (Mod 3)',
    recommendedPath: '/planners/energy',
    description: 'Drives diesel displacement across the tower footprint, models 5-10 year load growth using Prophet/LSTM ensembles, and verifies carbon reduction credits.',
    permissions: [
      'Configure Diesel vs Solar Transition Thresholds',
      'Approve Green Energy CAPEX Allocations',
      'Generate ESG Carbon Abatement Reports',
      'Monitor Grid Reliability Telemetry',
      'Track Clean Energy Subsidies & Payback'
    ],
    operationalKpis: [
      { label: 'Annual Diesel OPEX Saved', value: '₹412 Cr', trend: 'up', trendValue: '+14.2% YoY', subtext: 'Across 500k Towers' },
      { label: 'Carbon CO₂ Mitigated', value: '1,420 Tons', trend: 'down', trendValue: '-63% Emission', subtext: 'Green Transition' },
      { label: 'Solar-Hybrid Penetration', value: '75.0%', trend: 'up', trendValue: 'Target: 85% by 2028', subtext: '3.2 Yr Payback' },
      { label: 'Diesel Run-Hours / Site', value: '2.1 Hrs/day', trend: 'down', trendValue: '-68% vs Grid/Diesel', subtext: 'Solar Battery Bank' }
    ]
  },
  EXECUTIVE_CXO: {
    id: 'EXECUTIVE_CXO',
    title: 'Executive Leadership / CXO',
    subtitle: 'Portfolio Valuation & Strategic AI Superiority',
    department: 'Executive Committee & Board of Directors',
    badgeVariant: 'indigo',
    primaryModule: 'Executive Portal & Benchmark Hub',
    recommendedPath: '/results-analysis',
    description: 'Reviews enterprise-level portfolio health, nationwide EBITDA margin expansion, multi-operator tenancy leverage, and empirical superiority over legacy systems.',
    permissions: [
      'Enterprise Executive Portal Access',
      'View Model Superiority & Empirical Benchmarks',
      'Authorize Pan-India Capital Budgets',
      'Review Multi-Agent Orchestration Logs',
      'Export Executive Board Briefings'
    ],
    operationalKpis: [
      { label: 'Total Managed Towers', value: '512,480', trend: 'up', trendValue: '+3.4% YoY', subtext: 'Indus / ATC / Infratel' },
      { label: 'Portfolio Tenancy Ratio', value: '2.25x', trend: 'up', trendValue: 'ARPTo: ₹78.4k / mo', subtext: 'Industry Leading' },
      { label: 'Net Annual OPEX Reduction', value: '₹580 Cr', trend: 'up', trendValue: '36.9% OPEX Savings', subtext: 'AI Driven Fleet' },
      { label: 'AI vs Legacy Superiority', value: '94.8% R²', trend: 'up', trendValue: '45d to 1.8s Planning', subtext: 'Empirical Benchmark' }
    ]
  },
  REGULATORY_COMPLIANCE: {
    id: 'REGULATORY_COMPLIANCE',
    title: 'DoT & TRAI Regulatory Compliance Officer',
    subtitle: 'DoT 2013 EMR Radiation Norms, SACFA & Municipal Approvals',
    department: 'Legal, Regulatory Affairs & Governance',
    badgeVariant: 'emerald',
    primaryModule: 'Regulatory Compliance RAG (Mod 5 & 6)',
    recommendedPath: '/agents',
    description: 'Ensures strict adherence to Department of Telecommunications (DoT) 0.45 W/m² radiation limits, manages SACFA clearances, and validates ICRA rating metrics.',
    permissions: [
      'Audit DoT EMR Radiation Clearances',
      'Inspect SACFA & Municipal Zoning Approvals',
      'Query ICRA & TRAI RAG Citation Store',
      'Verify TERM Cell Self-Certifications',
      'Issue Regulatory Non-Compliance Flags'
    ],
    operationalKpis: [
      { label: 'DoT EMR Compliance Rate', value: '100.0%', trend: 'up', trendValue: '0.45 W/m² Limit', subtext: 'Zero Violations' },
      { label: 'SACFA Clearances Granted', value: '488 / 500', trend: 'up', trendValue: '12 In Process', subtext: 'Civil Aviation Clear' },
      { label: 'Penalty Risk Avoidance', value: '₹0 Liability', trend: 'down', trendValue: '₹5L / site saved', subtext: 'Strict Pre-Audit' },
      { label: 'TERM Cell Certifications', value: '500 Sites', trend: 'up', trendValue: '100% Certified', subtext: 'Annual Filing Done' }
    ]
  },
  SPECTRUM_MANAGER: {
    id: 'SPECTRUM_MANAGER',
    title: 'Spectrum & Capacity Manager',
    subtitle: 'Dynamic Bandwidth Allocation & 4G/5G Spectrum Sharing',
    department: 'Spectrum Strategy & Capacity Management',
    badgeVariant: 'indigo',
    primaryModule: 'Spectrum Management (Mod 4)',
    recommendedPath: '/planners/spectrum',
    description: 'Monitors real-time frequency utilization across 700MHz to 3500MHz (5G), triggers Dynamic Spectrum Sharing (DSS), and executes carrier aggregation.',
    permissions: [
      'Trigger 4G/5G Dynamic Spectrum Sharing (DSS)',
      'Execute Carrier Aggregation Traffic Shifting',
      'Monitor Real-Time Frequency Band Congestion',
      'Rebalance 1800MHz to 3500MHz Spectrum',
      'Analyze Operator Bandwidth SLAs'
    ],
    operationalKpis: [
      { label: 'Avg Spectrum Utilization', value: '82.4%', trend: 'up', trendValue: 'Optimized Peak Load', subtext: '4G & 5G Bands' },
      { label: '5G Throughput Multiplier', value: '2.08x', trend: 'up', trendValue: '+108% Bandwidth', subtext: 'DSS Enabled' },
      { label: 'Congested Frequency Cells', value: '3 Bands', trend: 'down', trendValue: '-42% Congestion', subtext: '1800MHz Rebalanced' },
      { label: 'QoS Capacity Gain', value: '+28.5%', trend: 'up', trendValue: 'Carrier Aggregated', subtext: 'Low Latency SLA' }
    ]
  }
};

interface RoleState {
  currentRole: UserRole;
  profile: UserRoleProfile;
  setRole: (role: UserRole) => void;
  hasPermission: (permission: string) => boolean;
}

export const useRoleStore = create<RoleState>((set, get) => ({
  currentRole: 'NETWORK_PLANNER',
  profile: ROLE_PROFILES.NETWORK_PLANNER,
  setRole: (role: UserRole) => {
    const profile = ROLE_PROFILES[role] || ROLE_PROFILES.NETWORK_PLANNER;
    set({ currentRole: role, profile });
  },
  hasPermission: (permission: string) => {
    return get().profile.permissions.includes(permission);
  }
}));
