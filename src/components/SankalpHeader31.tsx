'use client';

import React, { useState } from 'react';
import { Mode31Id, IndianLanguage } from '../types/sankalp31';
import { t } from '../lib/translations';
import { LiveTallySyncModal } from './ui/LiveTallySyncModal';
import { ReportDispatcherModal } from './ui/ReportDispatcherModal';
import { Globe2, Share2, User, Database, Menu, X } from 'lucide-react';

interface SankalpHeader31Props {
  currentMode: Mode31Id;
  onModeChange: (mode: Mode31Id) => void;
  language: IndianLanguage;
  onLanguageChange: (lang: IndianLanguage) => void;
}

export function SankalpHeader31({
  currentMode,
  onModeChange,
  language,
  onLanguageChange,
}: SankalpHeader31Props) {
  const [isTallyModalOpen, setIsTallyModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const modeButtons = [
    { mode: 'sankalp_brief' as Mode31Id, labelKey: 'brief' },
    { mode: 'sankalp_vision_3d' as Mode31Id, labelKey: 'vision3d' },
    { mode: 'state_explorer' as Mode31Id, labelKey: 'bharatDarshan' },
    { mode: 'yugantar_time_travel' as Mode31Id, labelKey: 'yugantar' },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 h-[64px] bg-[#0A0E1A]/90 backdrop-blur-xl border-b border-white/10 px-4 md:px-6 flex items-center justify-between shadow-2xl">
        {/* Left: Logo + Desktop Mode Switcher */}
        <div className="flex items-center">
          <div className="flex items-center gap-3 md:border-r md:border-white/15 md:pr-6 md:mr-6">
            <div
              className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FF6B35] to-[#1B2A4A] border border-amber-500/40 flex items-center justify-center text-amber-300 font-bold font-serif text-sm shadow-md"
              aria-label="Sankalp logo"
            >
              संकल्प
            </div>
            <div className="hidden md:block">
              <span className="font-extrabold text-sm text-white tracking-wide block leading-none">
                SANKALP
              </span>
              <span className="text-[10px] text-slate-300 font-mono block mt-0.5">
                {t('tagline', language)}
              </span>
            </div>
          </div>

          {/* Desktop Mode Buttons */}
          <div className="hidden md:flex items-center gap-2">
            {modeButtons.map(({ mode, labelKey }) => (
              <button
                key={mode}
                onClick={() => onModeChange(mode)}
                className={
                  currentMode === mode || (mode === 'state_explorer' && currentMode === 'city_analytics')
                    ? 'btn-primary text-xs py-1.5'
                    : 'btn-secondary text-xs py-1.5'
                }
                aria-label={t(labelKey, language)}
                aria-current={currentMode === mode ? 'page' : undefined}
              >
                {t(labelKey, language)}
              </button>
            ))}
          </div>
        </div>

        {/* Center: Verified badge (desktop) */}
        <div className="hidden md:flex items-center justify-center border-x border-white/15 px-6">
          <span
            className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold border border-emerald-500/30"
            aria-label="Verified status"
          >
            {t('verified', language)}
          </span>
        </div>

        {/* Right: Actions + Mobile menu toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsTallyModalOpen(true)}
            className="btn-secondary text-xs py-1.5 px-3 border-amber-500/40 text-amber-300 hidden sm:flex items-center gap-1.5"
            aria-label="Sync Tally"
          >
            <Database className="w-3.5 h-3.5 text-amber-400" />{' '}
            <span className="hidden lg:inline">Tally Sync</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 bg-black/40 border border-white/15 px-3 py-1.5 rounded-xl text-xs font-medium">
            <Globe2 className="w-3.5 h-3.5 text-[#FF6B35]" />
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as IndianLanguage)}
              className="bg-transparent text-white font-bold focus:outline-none cursor-pointer text-xs"
              aria-label="Select language"
            >
              <option value="EN" className="bg-slate-900 text-white">English</option>
              <option value="HI" className="bg-slate-900 text-white">हिन्दी</option>
              <option value="GU" className="bg-slate-900 text-white">ગુજરાતી</option>
              <option value="MR" className="bg-slate-900 text-white">मराठी</option>
              <option value="BN" className="bg-slate-900 text-white">বাংলা</option>
              <option value="TA" className="bg-slate-900 text-white">தமிழ்</option>
            </select>
          </div>

          <button
            onClick={() => setIsReportModalOpen(true)}
            className="p-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-300 transition-colors cursor-pointer"
            aria-label="Share report"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <div
            className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-[#FF6B35] flex items-center justify-center text-black font-bold text-xs shadow-md border border-white/20"
            aria-label="User menu"
          >
            <User className="w-4 h-4 text-black" />
          </div>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden p-2 text-white cursor-pointer"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Mode Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed top-[64px] left-0 right-0 bg-[#0A0E1A]/95 backdrop-blur-xl border-b border-white/10 p-4 z-40 flex flex-col gap-2 shadow-2xl">
          {modeButtons.map(({ mode, labelKey }) => (
            <button
              key={mode}
              onClick={() => {
                onModeChange(mode);
                setMobileMenuOpen(false);
              }}
              className={currentMode === mode ? 'btn-primary text-sm py-2 w-full justify-center' : 'btn-secondary text-sm py-2 w-full justify-center'}
              aria-label={t(labelKey, language)}
            >
              {t(labelKey, language)}
            </button>
          ))}
          <div className="flex items-center gap-2 bg-black/40 border border-white/15 px-3 py-2 rounded-xl text-xs font-medium mt-2">
            <Globe2 className="w-4 h-4 text-[#FF6B35]" />
            <select
              value={language}
              onChange={(e) => {
                onLanguageChange(e.target.value as IndianLanguage);
                setMobileMenuOpen(false);
              }}
              className="bg-transparent text-white font-bold focus:outline-none cursor-pointer text-xs flex-1"
              aria-label="Select language"
            >
              <option value="EN" className="bg-slate-900 text-white">English</option>
              <option value="HI" className="bg-slate-900 text-white">हिन्दी</option>
              <option value="GU" className="bg-slate-900 text-white">ગુજરાતી</option>
              <option value="MR" className="bg-slate-900 text-white">मराठी</option>
              <option value="BN" className="bg-slate-900 text-white">বাংলা</option>
              <option value="TA" className="bg-slate-900 text-white">தமிழ்</option>
            </select>
          </div>
        </div>
      )}

      <LiveTallySyncModal isOpen={isTallyModalOpen} onClose={() => setIsTallyModalOpen(false)} />
      <ReportDispatcherModal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} />
    </>
  );
}
