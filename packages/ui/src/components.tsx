import React from 'react';

export interface CardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  headerAction?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ title, subtitle, children, className = '', headerAction }) => {
  return (
    <div className={`bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-lg backdrop-blur-md ${className}`}>
      {(title || headerAction) && (
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
          <div>
            {title && <h3 className="text-base font-semibold text-slate-100 tracking-wide">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      {children}
    </div>
  );
};

export interface BadgeProps {
  variant?: 'emerald' | 'amber' | 'rose' | 'cyan' | 'indigo' | 'slate';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'indigo', children, className = '' }) => {
  const styles = {
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    rose: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    indigo: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    slate: 'bg-slate-800 text-slate-300 border-slate-700',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[variant]} ${className}`}>
      {children}
    </span>
  );
};

export interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon?: React.ReactNode;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, subtext, trend, trendValue, icon }) => {
  return (
    <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition-colors">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">{label}</span>
        {icon && <div className="text-slate-400 p-2 bg-slate-800/50 rounded-lg">{icon}</div>}
      </div>
      <div className="mt-3">
        <div className="text-2xl font-bold text-white font-mono">{value}</div>
        {(subtext || trendValue) && (
          <div className="flex items-center space-x-2 mt-1.5 text-xs">
            {trendValue && (
              <span className={trend === 'up' ? 'text-emerald-400 font-semibold' : trend === 'down' ? 'text-rose-400 font-semibold' : 'text-slate-400'}>
                {trend === 'up' ? '▲' : trend === 'down' ? '▼' : '•'} {trendValue}
              </span>
            )}
            {subtext && <span className="text-slate-500 truncate">{subtext}</span>}
          </div>
        )}
      </div>
    </div>
  );
};
