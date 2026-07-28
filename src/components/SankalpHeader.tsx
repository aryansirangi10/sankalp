'use client';

import React from 'react';
import { SankalpMode, IndianLanguage } from '@/types/sankalp';
import { LayoutDashboard, Box, Globe, Globe2, TrendingUp, Sparkles } from 'lucide-react';

interface SankalpHeaderProps {
  currentMode: SankalpMode;
  onModeChange: (mode: SankalpMode) => void;
  language: IndianLanguage;
  onLanguageChange: (lang: IndianLanguage) => void;
}

export function SankalpHeader({
  currentMode,
  onModeChange,
  language,
  onLanguageChange,
}: SankalpHeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-[#0A0E1A]/95 backdrop-blur-xl border-b border-white/10 px-6 py-3 flex items-center justify-between shadow-2xl">
      {/* Logo & Brand Identity */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF6B35] to-[#1B2A4A] border border-amber-500/40 flex items-center justify-center text-amber-300 font-bold font-serif text-lg shadow-lg">
             संकल्प
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base text-white tracking-wide">SANKALP</span>
              <span className="px-2 py-0.5 rounded bg-saffron-500/20 text-saffron-300 text-[10px] font-mono font-semibold border border-saffron-500/30 uppercase">
                Enterprise Bharat
              </span>
            </div>
            <span className="text-[11px] text-slate-400 font-mono block">Data-Driven Decisions for Bharat 🇮🇳</span>
          </div>
        </div>

        {/* Live Indian Markets Ticker */}
        <div className="hidden lg:flex items-center gap-4 pl-6 border-l border-white/10 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>NIFTY 50: 22,212.70 (+0.9%)</span>
          </div>
          <div className="flex items-center gap-1.5 text-amber-300">
            <span>SENSEX: 73,158.24 (+1.1%)</span>
          </div>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex items-center p-1 rounded-xl bg-black/50 border border-white/10 gap-1">
        <button
          onClick={() => onModeChange('brief')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            currentMode === 'brief'
              ? 'bg-gradient-to-r from-[#FF6B35] to-[#1B2A4A] text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Sankalp Brief (CEO)</span>
        </button>

        <button
          onClick={() => onModeChange('vision_3d')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            currentMode === 'vision_3d'
              ? 'bg-gradient-to-r from-[#FF6B35] to-[#1B2A4A] text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Box className="w-4 h-4" />
          <span>Sankalp Vision 3D</span>
        </button>

        <button
          onClick={() => onModeChange('bharat_darshan')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            currentMode === 'bharat_darshan'
              ? 'bg-gradient-to-r from-[#FF6B35] to-[#1B2A4A] text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>Bharat Darshan & GST</span>
        </button>
      </div>

      {/* Language Switcher */}
      <div className="flex items-center gap-2 bg-black/40 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-medium">
        <Globe2 className="w-3.5 h-3.5 text-saffron-400" />
        <span className="text-slate-400">Language:</span>
        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value as IndianLanguage)}
          className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
        >
          <option value="EN" className="bg-slate-900 text-white">English</option>
          <option value="HI" className="bg-slate-900 text-white">हिन्दी (Hindi)</option>
          <option value="GU" className="bg-slate-900 text-white">ગુજરાતી (Gujarati)</option>
          <option value="MR" className="bg-slate-900 text-white">मराठी (Marathi)</option>
          <option value="BN" className="bg-slate-900 text-white">বাংলা (Bengali)</option>
          <option value="TA" className="bg-slate-900 text-white">தமிழ் (Tamil)</option>
        </select>
      </div>
    </header>
  );
}
