'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRoleStore } from '../store/useRoleStore';
import {
  Radio,
  MapPin,
  Wrench,
  Zap,
  Activity,
  Brain,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  Award,
  Sparkles,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

export const AppSidebar: React.FC = () => {
  const pathname = usePathname();
  const { currentRole, profile } = useRoleStore();

  const navItems = [
    {
      href: '/',
      label: 'Executive Portal',
      icon: <Activity className="w-4 h-4 text-cyan-400" />,
      modTag: 'Overview',
      tagColor: 'border-cyan-500/20 text-cyan-400 bg-cyan-500/10',
      isPrimaryFor: currentRole === 'EXECUTIVE_CXO'
    },
    {
      href: '/planners/tower-placement',
      label: 'Tower Placement',
      icon: <MapPin className="w-4 h-4 text-emerald-400" />,
      modTag: 'Mod 1',
      tagColor: 'border-emerald-500/20 text-emerald-400 bg-emerald-500/10',
      isPrimaryFor: currentRole === 'NETWORK_PLANNER'
    },
    {
      href: '/planners/maintenance',
      label: 'Predictive Maintenance',
      icon: <Wrench className="w-4 h-4 text-rose-400" />,
      modTag: 'Mod 2',
      tagColor: 'border-rose-500/20 text-rose-400 bg-rose-500/10',
      isPrimaryFor: currentRole === 'FIELD_OPERATIONS'
    },
    {
      href: '/planners/energy',
      label: '5-10Y Energy Forecast',
      icon: <Zap className="w-4 h-4 text-amber-400" />,
      modTag: 'Mod 3',
      tagColor: 'border-amber-500/20 text-amber-400 bg-amber-500/10',
      isPrimaryFor: currentRole === 'ENERGY_ESG_MANAGER'
    },
    {
      href: '/planners/spectrum',
      label: 'Spectrum Allocation',
      icon: <TrendingUp className="w-4 h-4 text-indigo-400" />,
      modTag: 'Mod 4',
      tagColor: 'border-indigo-500/20 text-indigo-400 bg-indigo-500/10',
      isPrimaryFor: currentRole === 'SPECTRUM_MANAGER'
    },
    {
      href: '/agents',
      label: 'LangGraph AI Workbench',
      icon: <Brain className="w-4 h-4 text-cyan-400" />,
      modTag: 'Mod 5 & 6',
      tagColor: 'border-cyan-500/20 text-cyan-400 bg-cyan-500/10',
      isPrimaryFor: currentRole === 'REGULATORY_COMPLIANCE'
    },
    {
      href: '/results-analysis',
      label: 'Result Analysis & AI vs Legacy',
      icon: <Award className="w-4 h-4 text-amber-400" />,
      modTag: 'Benchmark',
      tagColor: 'border-amber-500/20 text-amber-400 bg-amber-500/10',
      isPrimaryFor: currentRole === 'EXECUTIVE_CXO'
    }
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between hidden lg:flex shrink-0">
      <div className="p-4 space-y-5 overflow-y-auto">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center space-x-3 group px-2">
          <div className="p-2.5 bg-gradient-to-tr from-cyan-600 to-indigo-600 rounded-xl text-white shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
            <Radio className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="text-lg font-black tracking-tight text-white flex items-center gap-1">
              Tower<span className="text-cyan-400">Mind</span>
            </div>
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Telecom AI OS</div>
          </div>
        </Link>

        {/* Module Nav Links */}
        <nav className="space-y-1">
          <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center justify-between">
            <span>Navigation</span>
            <span className="text-slate-600 text-[9px]">v2.0 RBAC</span>
          </div>

          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group relative ${
                  isActive
                    ? 'bg-slate-800 text-white shadow-inner border border-slate-700/80'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                } ${
                  item.isPrimaryFor ? 'ring-1 ring-cyan-500/40 bg-cyan-950/20' : ''
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  {item.icon}
                  <span className="truncate text-xs font-semibold">{item.label}</span>
                </div>

                <div className="flex items-center space-x-1.5 shrink-0">
                  {item.isPrimaryFor ? (
                    <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider animate-pulse">
                      Primary
                    </span>
                  ) : (
                    <span className={`border text-[10px] px-2 py-0.5 rounded-full font-mono ${item.tagColor}`}>
                      {item.modTag}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Active Role Card */}
        <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-inner space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-cyan-400">
              Active Role Profile
            </span>
            <span className="text-[10px] text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
              RBAC
            </span>
          </div>

          <div>
            <div className="text-xs font-bold text-white tracking-tight">{profile.title}</div>
            <div className="text-[10px] text-slate-400 truncate mt-0.5">{profile.department}</div>
          </div>

          <div className="space-y-1 pt-1 border-t border-slate-900 text-[10px] text-slate-300">
            {profile.permissions.slice(0, 2).map((perm, i) => (
              <div key={i} className="flex items-center space-x-1.5 truncate">
                <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="truncate">{perm}</span>
              </div>
            ))}
          </div>

          {pathname !== profile.recommendedPath && (
            <Link
              href={profile.recommendedPath}
              className="mt-2 flex items-center justify-between w-full px-2.5 py-1.5 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 rounded-xl text-[11px] font-semibold transition-all group"
            >
              <span>Go to Primary View</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          )}
        </div>
      </div>

      {/* Bottom Regulatory Compliance Status */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/50">
        <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400 mb-1">
          <ShieldCheck className="w-4 h-4" />
          <span>DoT / TRAI Compliant</span>
        </div>
        <p className="text-[10px] text-slate-400 leading-snug">
          Grounded in ICRA Rating Methodology & DoT EMR Radiation Guidelines 2013 (0.45 W/m² limit).
        </p>
      </div>
    </aside>
  );
};
