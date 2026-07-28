'use client';

import React from 'react';
import { Mode31Id, IndianLanguage } from '../../types/sankalp31';
import { Network, Truck, Boxes } from 'lucide-react';

interface VyaparNetworkHubProps {
  subMode: Mode31Id;
  language?: IndianLanguage;
}

export function VyaparNetworkHub({ subMode, language = 'EN' }: VyaparNetworkHubProps) {
  return (
    <div className="min-h-screen bg-[#0A0E1A] text-slate-100 p-6 space-y-6 max-w-[1600px] mx-auto">
      <div className="glass-panel p-6 border border-white/10 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg text-white uppercase">
              {subMode === 'distributor_network' && 'DISTRIBUTOR NETWORK (VYAPAR SETU • 500+ DEALERS)'}
              {subMode === 'supply_chain' && 'SUPPLY CHAIN & LOGISTICS COMMAND CENTER'}
              {subMode === 'inventory_panchayat' && 'INVENTORY PANCHAYAT (ABC & FSN ANALYSIS)'}
            </h2>
            <p className="text-xs text-slate-400">Pan-India distribution channel telemetry & warehouse stock levels</p>
          </div>
          <Network className="w-5 h-5 text-amber-400" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 rounded-2xl bg-black/40 border border-amber-500/40 space-y-2 font-mono text-xs">
            <span className="font-bold text-amber-400 uppercase block">ACTIVE DISTRIBUTORS</span>
            <div className="text-3xl font-extrabold text-white">524 Dealers</div>
            <p className="text-slate-300">Coverage: 28 States & 8 UTs</p>
          </div>

          <div className="p-5 rounded-2xl bg-black/40 border border-cyan-500/40 space-y-2 font-mono text-xs">
            <span className="font-bold text-cyan-400 uppercase block">ON-TIME DELIVERY (OTD)</span>
            <div className="text-3xl font-extrabold text-cyan-300">96.8%</div>
            <p className="text-slate-300">Avg Lead Time: 1.8 Days</p>
          </div>

          <div className="p-5 rounded-2xl bg-black/40 border border-emerald-500/40 space-y-2 font-mono text-xs">
            <span className="font-bold text-emerald-400 uppercase block">INVENTORY HEALTH INDEX</span>
            <div className="text-3xl font-extrabold text-emerald-300">89/100</div>
            <p className="text-slate-300">Fast-Moving (FSN A): 72%</p>
          </div>
        </div>
      </div>
    </div>
  );
}
