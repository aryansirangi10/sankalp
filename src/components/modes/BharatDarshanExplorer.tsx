'use client';

import React from 'react';
import { Mode31Id, IndianLanguage } from '../../types/sankalp31';
import { BharatDarshanMode } from '../BharatDarshanMode';
import { TIER_1_CITIES } from '../../lib/indianStates';
import { MapPin } from 'lucide-react';

interface BharatDarshanExplorerProps {
  subMode: Mode31Id;
  language?: IndianLanguage;
}

export function BharatDarshanExplorer({ subMode, language = 'EN' }: BharatDarshanExplorerProps) {
  if (subMode === 'state_explorer') {
    return <BharatDarshanMode />;
  }

  return (
    <div className="min-h-screen bg-[#0A0E1A] text-slate-100 p-6 space-y-6 max-w-[1600px] mx-auto">
      <div className="glass-panel p-6 border border-white/10 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg text-white uppercase">
              {subMode === 'city_analytics' && 'CITY ANALYTICS (TIER-1, 2, 3 TIER SYSTEM)'}
              {subMode === 'pincode_intelligence' && '19,000+ PIN CODE INTELLIGENCE & HEATMAPS'}
              {subMode === 'constituency_analytics' && '543 LOK SABHA CONSTITUENCY ECONOMIC ANALYTICS'}
            </h2>
            <p className="text-xs text-slate-400">Granular regional demographics & purchasing power index</p>
          </div>
          <MapPin className="w-5 h-5 text-[#FF6B35]" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {TIER_1_CITIES.map((c, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-black/40 border border-white/10 font-mono text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">{c.name}</span>
                <span className="px-2 py-0.5 rounded bg-saffron-500/20 text-[#FF6B35] text-[10px]">
                  {c.tier}
                </span>
              </div>
              <div className="text-slate-400">Sales/Min: <strong className="text-emerald-400">{c.salesPerMin} orders</strong></div>
              <div className="text-slate-400">Coords: <span className="text-cyan-300">{c.lat.toFixed(2)}, {c.lng.toFixed(2)}</span></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
