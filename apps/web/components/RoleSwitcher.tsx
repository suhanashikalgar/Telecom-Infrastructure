'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRoleStore, ROLE_PROFILES } from '../store/useRoleStore';
import { UserRole } from '@towermind/types';
import {
  UserCheck,
  ChevronDown,
  Check,
  Sparkles,
  MapPin,
  Wrench,
  Zap,
  TrendingUp,
  ShieldCheck,
  Activity,
  Briefcase
} from 'lucide-react';

const ROLE_ICONS: Record<UserRole, React.ReactNode> = {
  NETWORK_PLANNER: <MapPin className="w-4 h-4 text-cyan-400" />,
  FIELD_OPERATIONS: <Wrench className="w-4 h-4 text-rose-400" />,
  ENERGY_ESG_MANAGER: <Zap className="w-4 h-4 text-amber-400" />,
  EXECUTIVE_CXO: <Activity className="w-4 h-4 text-indigo-400" />,
  REGULATORY_COMPLIANCE: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
  SPECTRUM_MANAGER: <TrendingUp className="w-4 h-4 text-cyan-400" />
};

export const RoleSwitcher: React.FC = () => {
  const { currentRole, profile, setRole } = useRoleStore();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const rolesList = Object.values(ROLE_PROFILES);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Role Selector Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-slate-800/90 hover:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700/80 hover:border-cyan-500/50 flex items-center space-x-2 text-xs transition-all shadow-sm focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
        title="Switch active telecom operational role"
      >
        <div className="flex items-center space-x-1.5">
          {ROLE_ICONS[currentRole]}
          <span className="text-slate-400 font-medium">Role:</span>
          <span className="text-white font-bold">{profile.title}</span>
        </div>
        <span className="bg-slate-700/70 text-slate-300 text-[10px] px-1.5 py-0.5 rounded font-mono hidden sm:inline-block">
          Switch
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl z-50 overflow-hidden backdrop-blur-xl animate-in fade-in zoom-in-95 duration-100">
          <div className="p-3 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Briefcase className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Select Operational Role
              </span>
            </div>
            <span className="text-[10px] text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-full font-semibold">
              6 Industry Roles
            </span>
          </div>

          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-800/60 p-1.5">
            {rolesList.map((r) => {
              const isSelected = r.id === currentRole;
              return (
                <button
                  key={r.id}
                  onClick={() => {
                    setRole(r.id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl transition-all flex items-start space-x-3 group ${
                    isSelected
                      ? 'bg-slate-800/90 border border-cyan-500/30 text-white'
                      : 'hover:bg-slate-800/50 text-slate-300 hover:text-white'
                  }`}
                >
                  <div className={`p-2 rounded-xl mt-0.5 ${
                    isSelected ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-slate-800 text-slate-400 group-hover:text-slate-200'
                  }`}>
                    {ROLE_ICONS[r.id]}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white tracking-tight truncate">
                        {r.title}
                      </span>
                      {isSelected && (
                        <span className="flex items-center text-[10px] text-cyan-400 font-semibold bg-cyan-500/10 px-1.5 py-0.5 rounded border border-cyan-500/20">
                          <Check className="w-3 h-3 mr-1" /> Active
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 font-medium truncate mt-0.5">
                      {r.department}
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 mt-1 leading-snug">
                      {r.description}
                    </p>
                    <div className="mt-1.5 flex items-center space-x-2">
                      <span className="text-[9px] uppercase tracking-wider text-slate-500 font-semibold">Primary:</span>
                      <span className="text-[10px] text-indigo-400 font-mono font-semibold">
                        {r.primaryModule}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-2.5 bg-slate-950/80 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Dynamic UI, KPIs & permissions adapt instantly.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
