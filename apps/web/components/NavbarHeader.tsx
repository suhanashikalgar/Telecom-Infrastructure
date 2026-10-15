'use client';

import React from 'react';
import { useRoleStore } from '../store/useRoleStore';
import { RoleSwitcher } from './RoleSwitcher';
import { ShieldCheck, Zap, Wrench, MapPin, Activity, TrendingUp } from 'lucide-react';

export const NavbarHeader: React.FC = () => {
  const { currentRole, profile } = useRoleStore();

  return (
    <header className="bg-slate-900/90 border-b border-slate-800 text-xs py-2 px-4 flex items-center justify-between backdrop-blur-md sticky top-0 z-40">
      {/* Left: Operational System Ticker */}
      <div className="flex items-center space-x-4 min-w-0">
        <div className="flex items-center space-x-2 shrink-0">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="font-semibold tracking-wide text-slate-200 hidden sm:inline">TOWERMIND AI OS:</span>
          <span className="text-emerald-400 font-mono text-[11px]">ONLINE (9 Agents)</span>
        </div>

        {/* Dynamic Role-Specific Operational Ticker Indicators */}
        <div className="hidden md:flex items-center space-x-3 text-slate-400 border-l border-slate-800 pl-4 text-[11px] truncate">
          {currentRole === 'NETWORK_PLANNER' && (
            <>
              <span className="flex items-center gap-1.5"><MapPin className="w-3 h-3 text-cyan-400" /> Planned Sites: <strong className="text-slate-200 font-mono">142 Sites</strong></span>
              <span>•</span>
              <span>Avg Tenancy: <strong className="text-cyan-400 font-mono">2.25x</strong></span>
              <span>•</span>
              <span>Coverage Gain: <strong className="text-emerald-400 font-mono">+88.4%</strong></span>
            </>
          )}

          {currentRole === 'FIELD_OPERATIONS' && (
            <>
              <span className="flex items-center gap-1.5"><Wrench className="w-3 h-3 text-rose-400" /> Critical Sites: <strong className="text-rose-400 font-mono">14 Alerts</strong></span>
              <span>•</span>
              <span>Auto WOs: <strong className="text-amber-400 font-mono">8 Dispatched</strong></span>
              <span>•</span>
              <span>Outage Prevention: <strong className="text-emerald-400 font-mono">92.2%</strong></span>
            </>
          )}

          {currentRole === 'ENERGY_ESG_MANAGER' && (
            <>
              <span className="flex items-center gap-1.5"><Zap className="w-3 h-3 text-amber-400" /> Diesel Saved: <strong className="text-emerald-400 font-mono">₹412 Cr/yr</strong></span>
              <span>•</span>
              <span>CO₂ Mitigated: <strong className="text-cyan-400 font-mono">1,420 Tons</strong></span>
              <span>•</span>
              <span>Solar Penetration: <strong className="text-amber-400 font-mono">75.0%</strong></span>
            </>
          )}

          {currentRole === 'EXECUTIVE_CXO' && (
            <>
              <span className="flex items-center gap-1.5"><Activity className="w-3 h-3 text-indigo-400" /> Managed Assets: <strong className="text-slate-200 font-mono">512,480 Towers</strong></span>
              <span>•</span>
              <span>Tenancy Ratio: <strong className="text-cyan-400 font-mono">2.25x</strong></span>
              <span>•</span>
              <span>Net OPEX Savings: <strong className="text-emerald-400 font-mono">₹580 Cr/yr</strong></span>
            </>
          )}

          {currentRole === 'REGULATORY_COMPLIANCE' && (
            <>
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-3 h-3 text-emerald-400" /> DoT EMR Limit: <strong className="text-emerald-400 font-mono">0.45 W/m² (100% Compliant)</strong></span>
              <span>•</span>
              <span>SACFA Cleared: <strong className="text-cyan-400 font-mono">488/500</strong></span>
              <span>•</span>
              <span>Penalty Liability: <strong className="text-slate-200 font-mono">₹0</strong></span>
            </>
          )}

          {currentRole === 'SPECTRUM_MANAGER' && (
            <>
              <span className="flex items-center gap-1.5"><TrendingUp className="w-3 h-3 text-cyan-400" /> Band Utilization: <strong className="text-cyan-400 font-mono">82.4% Avg</strong></span>
              <span>•</span>
              <span>5G Throughput: <strong className="text-emerald-400 font-mono">2.08x Multiplier</strong></span>
              <span>•</span>
              <span>DSS Sharing: <strong className="text-indigo-400 font-mono">Active (1800/3500)</strong></span>
            </>
          )}
        </div>
      </div>

      {/* Right: Interactive Role Switcher */}
      <div className="flex items-center space-x-3 shrink-0">
        <RoleSwitcher />
      </div>
    </header>
  );
};
