'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw, Home, Radio, Terminal } from 'lucide-react';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[TowerMind System Exception Caught]:', error);
  }, [error]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6">
      <div className="max-w-xl w-full bg-slate-900 border border-rose-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden backdrop-blur-xl">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-start space-x-4">
          <div className="p-3 bg-rose-500/10 text-rose-400 rounded-2xl border border-rose-500/20 shrink-0">
            <AlertTriangle className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
              System Resilience Shield
            </span>
            <h2 className="text-xl font-bold text-white tracking-tight mt-1.5">
              Operational Exception Handled Gracefully
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              An unexpected condition occurred during module execution. The application state has been preserved to prevent data loss.
            </p>
          </div>
        </div>

        {/* Diagnostic Error Box */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs font-mono">
          <div className="flex items-center space-x-2 text-slate-400 border-b border-slate-900 pb-2">
            <Terminal className="w-3.5 h-3.5 text-rose-400" />
            <span className="text-[11px] font-semibold text-slate-300">Diagnostic Details</span>
            {error.digest && (
              <span className="ml-auto text-[10px] text-slate-500">Digest: {error.digest}</span>
            )}
          </div>
          <p className="text-rose-300 font-semibold break-words">
            {error.message || 'Unknown operational runtime error'}
          </p>
        </div>

        {/* Recovery Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="flex-1 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-cyan-600/20 flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry & Reset Workspace</span>
          </button>

          <Link
            href="/"
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" />
            <span>Executive Portal</span>
          </Link>
        </div>

        <div className="text-[11px] text-slate-500 text-center pt-2 border-t border-slate-800/80">
          TowerMind Telemetry & Multi-Agent Network Core • Error handled with zero data loss
        </div>
      </div>
    </div>
  );
}
