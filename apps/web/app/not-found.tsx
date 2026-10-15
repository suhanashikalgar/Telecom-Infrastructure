'use client';

import React from 'react';
import Link from 'next/link';
import { Radio, ArrowLeft, Home, MapPin, Wrench } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl text-center space-y-5">
        <div className="w-16 h-16 bg-cyan-500/10 text-cyan-400 rounded-2xl border border-cyan-500/20 flex items-center justify-center mx-auto">
          <Radio className="w-8 h-8 animate-pulse" />
        </div>

        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-500/10 px-2.5 py-0.5 rounded-full border border-cyan-500/20">
            404 • Resource Not Located
          </span>
          <h1 className="text-2xl font-black text-white tracking-tight mt-2">
            Telecom Sector Not Found
          </h1>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
            The requested telecom infrastructure coordinate or URL does not exist in the active Pan-India network routing table.
          </p>
        </div>

        <div className="pt-2 space-y-2">
          <Link
            href="/"
            className="w-full px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-cyan-600/20 flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" />
            <span>Return to Executive Portal</span>
          </Link>

          <Link
            href="/planners/tower-placement"
            className="w-full px-4 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700 flex items-center justify-center gap-2"
          >
            <MapPin className="w-4 h-4 text-emerald-400" />
            <span>Open Tower Placement Map</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
