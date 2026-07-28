'use client';

import React from 'react';
import { Mode31Id, IndianLanguage } from '../../types/sankalp31';
import { Flame, Calendar, BarChart3 } from 'lucide-react';

interface TyoharFestivalCenterProps {
  subMode: Mode31Id;
  language?: IndianLanguage;
}

export function TyoharFestivalCenter({ subMode, language = 'EN' }: TyoharFestivalCenterProps) {
  return (
    <div className="min-h-screen bg-[#0A0E1A] text-slate-100 p-6 space-y-6 max-w-[1600px] mx-auto">
      <div className="glass-panel p-6 border border-white/10 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg text-white uppercase">
              {subMode === 'festival_calendar' && 'INDIAN FESTIVAL CALENDAR & DEMAND FORECASTER'}
              {subMode === 'season_comparison' && 'SEASON-OVER-SEASON (YOY) FESTIVAL REVENUE COMPARISON'}
              {subMode === 'campaign_roi' && 'FESTIVAL CAMPAIGN ROAS & MEDIA EFFICIENCY'}
            </h2>
            <p className="text-xs text-slate-400">Diwali, Holi, Durga Puja, Eid, Onam & Pongal demand surge analytics</p>
          </div>
          <Flame className="w-5 h-5 text-amber-400" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 font-mono text-xs">
          <div className="p-5 rounded-2xl bg-black/40 border border-amber-500/40 space-y-2">
            <span className="font-bold text-amber-400 uppercase block">DIWALI SURGE MULTIPLIER</span>
            <div className="text-3xl font-extrabold text-white">2.8x Normal</div>
            <p className="text-slate-300">Revenue Spike: +₹1,450 Cr</p>
          </div>

          <div className="p-5 rounded-2xl bg-black/40 border border-emerald-500/40 space-y-2">
            <span className="font-bold text-emerald-400 uppercase block">HOLI YOY GROWTH</span>
            <div className="text-3xl font-extrabold text-emerald-300">+24.5%</div>
            <p className="text-slate-300">Tier-2/3 Demand Contribution: 62%</p>
          </div>

          <div className="p-5 rounded-2xl bg-black/40 border border-cyan-500/40 space-y-2">
            <span className="font-bold text-cyan-400 uppercase block">CAMPAIGN ROAS</span>
            <div className="text-3xl font-extrabold text-cyan-300">4.8x Return</div>
            <p className="text-slate-300">Media Spend: ₹12.5 Cr</p>
          </div>
        </div>
      </div>
    </div>
  );
}
