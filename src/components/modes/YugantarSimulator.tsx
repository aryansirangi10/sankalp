'use client';

import React, { useState } from 'react';
import { Sliders } from 'lucide-react';

export function YugantarSimulator() {
  const [gstDelta, setGstDelta] = useState(0); // -6% to +6%
  const [diwaliSurge, setDiwaliSurge] = useState(28); // 10% to 50%
  const [tier2Expansion, setTier2Expansion] = useState(15); // 0% to 40%

  // Dynamic Recalculation
  const baseRevenue = 12847; // ₹ Cr
  const simulatedRevenue = Math.round(
    baseRevenue * (1 + (diwaliSurge - 28) * 0.005 + tier2Expansion * 0.008 + gstDelta * 0.01)
  );
  const simulatedProfit = Math.round(simulatedRevenue * (0.266 + gstDelta * 0.002));
  const simulatedGst = Math.round(simulatedRevenue * (0.18 + gstDelta * 0.01));

  return (
    <div className="min-h-screen bg-[#0A0E1A] text-white p-6 space-y-6 max-w-[1600px] mx-auto">
      <div className="glass-card p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-white font-heading uppercase flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[#FF6B35]" /> YUGANTAR • WHAT-IF PREDICTIVE SCENARIO SIMULATOR
            </h2>
            <p className="text-xs text-slate-300 mt-1 font-mono">
              Adjust policy, taxation, and seasonal variables to simulate real-time financial impact.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-mono font-bold border border-amber-500/30">
            SIMULATION ENGINE ACTIVE
          </span>
        </div>

        {/* 3 Interactive Sliders */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Slider 1: GST Rate Adjustment */}
          <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-3 font-mono text-xs">
            <div className="flex justify-between items-center text-slate-200 font-bold">
              <span>GST RATE ADJUSTMENT</span>
              <span className="text-cyan-300 font-bold text-sm">
                {gstDelta > 0 ? `+${gstDelta}%` : `${gstDelta}%`}
              </span>
            </div>
            <input
              type="range"
              min="-6"
              max="6"
              value={gstDelta}
              onChange={(e) => setGstDelta(parseInt(e.target.value))}
              className="w-full accent-[#FF6B35] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>-6% (Tax Cut)</span>
              <span>0% (Current)</span>
              <span>+6% (Tax Hike)</span>
            </div>
          </div>

          {/* Slider 2: Diwali Demand Surge */}
          <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-3 font-mono text-xs">
            <div className="flex justify-between items-center text-slate-200 font-bold">
              <span>DIWALI FESTIVAL SURGE</span>
              <span className="text-amber-300 font-bold text-sm">+{diwaliSurge}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="50"
              value={diwaliSurge}
              onChange={(e) => setDiwaliSurge(parseInt(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>10% Low Surge</span>
              <span>28% Base</span>
              <span>50% Peak Surge</span>
            </div>
          </div>

          {/* Slider 3: Tier-2/3 Market Expansion */}
          <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-3 font-mono text-xs">
            <div className="flex justify-between items-center text-slate-200 font-bold">
              <span>TIER-2/3 MARKET EXPANSION</span>
              <span className="text-emerald-400 font-bold text-sm">+{tier2Expansion}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="40"
              value={tier2Expansion}
              onChange={(e) => setTier2Expansion(parseInt(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0% Base</span>
              <span>15% Planned</span>
              <span>40% Aggressive</span>
            </div>
          </div>
        </div>

        {/* Real-time Recalculated Output Tiles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          <div className="p-5 rounded-2xl bg-black/50 border border-[#FF6B35]/40 space-y-1">
            <span className="text-xs font-mono text-slate-300 uppercase block">SIMULATED TOTAL REVENUE</span>
            <div className="text-3xl font-extrabold text-[#FF6B35] font-mono">₹{simulatedRevenue.toLocaleString('en-IN')} Cr</div>
            <span className={`text-xs font-mono ${simulatedRevenue >= baseRevenue ? 'text-emerald-400' : 'text-red-400'}`}>
              {simulatedRevenue >= baseRevenue ? `+₹${simulatedRevenue - baseRevenue} Cr vs Base` : `-₹${baseRevenue - simulatedRevenue} Cr vs Base`}
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-black/50 border border-emerald-500/40 space-y-1">
            <span className="text-xs font-mono text-slate-300 uppercase block">SIMULATED NET PROFIT</span>
            <div className="text-3xl font-extrabold text-emerald-400 font-mono">₹{simulatedProfit.toLocaleString('en-IN')} Cr</div>
            <span className="text-xs font-mono text-slate-300">
              Margin: {((simulatedProfit / simulatedRevenue) * 100).toFixed(1)}%
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-black/50 border border-cyan-500/40 space-y-1">
            <span className="text-xs font-mono text-slate-300 uppercase block">SIMULATED GST COLLECTION</span>
            <div className="text-3xl font-extrabold text-cyan-300 font-mono">₹{simulatedGst.toLocaleString('en-IN')} Cr</div>
            <span className="text-xs font-mono text-cyan-400">Tax Liability Projection</span>
          </div>
        </div>
      </div>
    </div>
  );
}
