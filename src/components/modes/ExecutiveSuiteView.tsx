'use client';

import React from 'react';
import { Mode31Id, IndianLanguage } from '../../types/sankalp31';
import { SankalpBriefMode } from '../SankalpBriefMode';
import { BoardroomPresentationMode } from '../BoardroomPresentationMode';

interface ExecutiveSuiteViewProps {
  subMode: Mode31Id;
  onNavigateTo3D: () => void;
  onExitPresentation: () => void;
  language?: IndianLanguage;
}

export function ExecutiveSuiteView({ subMode, onNavigateTo3D, onExitPresentation, language = 'EN' }: ExecutiveSuiteViewProps) {
  if (subMode === 'sankalp_brief') {
    return <SankalpBriefMode onNavigateTo3D={onNavigateTo3D} language={language} />;
  }

  if (subMode === 'boardroom_presentation') {
    return <BoardroomPresentationMode onExit={onExitPresentation} />;
  }

  // Investor Relations (Mode 3)
  return (
    <div className="min-h-screen bg-[#0A0E1A] text-slate-100 p-6 space-y-6 max-w-[1600px] mx-auto">
      <div className="glass-panel p-6 border border-white/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-lg text-white">INVESTOR RELATIONS & SHAREHOLDING DASHBOARD</h2>
            <p className="text-xs text-slate-300">Quarterly Results, SEBI Compliance, and Shareholding Pattern</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold">
            NSE: STARKINDIA • BSE: 543210
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 pt-2">
          <div className="p-4 rounded-xl bg-black/40 border border-white/10 font-mono text-xs">
            <span className="text-slate-300 block mb-1">PROMOTERS SHARE</span>
            <div className="text-2xl font-bold text-white">54.2%</div>
            <span className="text-emerald-400 text-[10px]">Zero Pledged Shares</span>
          </div>

          <div className="p-4 rounded-xl bg-black/40 border border-white/10 font-mono text-xs">
            <span className="text-slate-300 block mb-1">FII HOLDING</span>
            <div className="text-2xl font-bold text-cyan-400">22.8%</div>
            <span className="text-cyan-400 text-[10px]">+1.4% Net Inflow Q4</span>
          </div>

          <div className="p-4 rounded-xl bg-black/40 border border-white/10 font-mono text-xs">
            <span className="text-slate-300 block mb-1">DII HOLDING</span>
            <div className="text-2xl font-bold text-purple-400">14.6%</div>
            <span className="text-slate-300 text-[10px]">Mutual Funds & LIC</span>
          </div>

          <div className="p-4 rounded-xl bg-black/40 border border-white/10 font-mono text-xs">
            <span className="text-slate-300 block mb-1">P/E MULTIPLE</span>
            <div className="text-2xl font-bold text-amber-400">24.5x</div>
            <span className="text-amber-300 text-[10px]">Industry Avg: 28.2x</span>
          </div>
        </div>
      </div>
    </div>
  );
}
