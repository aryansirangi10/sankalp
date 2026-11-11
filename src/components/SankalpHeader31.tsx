'use client';

import React, { memo, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Mode31Id, IndianLanguage, SANKALP_31_CATEGORIES, categoryOf } from '../types/sankalp31';
import { t } from '../lib/translations';
import { LiveTallySyncModal } from './ui/LiveTallySyncModal';
import { ReportDispatcherModal } from './ui/ReportDispatcherModal';
import { Globe2, Share2, User, Database, Search } from 'lucide-react';

/** Total header height (top bar + navigation row). Full-screen views offset by this. */
export const HEADER_HEIGHT_PX = 108;

interface SankalpHeader31Props {
  currentMode: Mode31Id;
  onModeChange: (mode: Mode31Id) => void;
  language: IndianLanguage;
  onLanguageChange: (lang: IndianLanguage) => void;
  onOpenSearch: () => void;
}

const LANGUAGES: { code: IndianLanguage; label: string }[] = [
  { code: 'EN', label: 'English' },
  { code: 'HI', label: 'हिन्दी' },
  { code: 'GU', label: 'ગુજરાતી' },
  { code: 'MR', label: 'मराठी' },
  { code: 'BN', label: 'বাংলা' },
  { code: 'TA', label: 'தமிழ்' },
];

export const SankalpHeader31 = memo(function SankalpHeader31({
  currentMode,
  onModeChange,
  language,
  onLanguageChange,
  onOpenSearch,
}: SankalpHeader31Props) {
  const [isTallyModalOpen, setIsTallyModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const activeCategory = categoryOf(currentMode);
  const activeModeRef = useRef<HTMLButtonElement>(null);

  // Keep the selected sub-mode visible in the horizontally scrolling nav
  useEffect(() => {
    activeModeRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [currentMode]);

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#0A0E1A]/95 backdrop-blur-md border-b border-white/10 shadow-2xl">
        {/* ── Top bar ─────────────────────────────────────────────────────── */}
        <div className="h-[64px] px-4 md:px-6 flex items-center justify-between gap-3">
          <button
            onClick={() => onModeChange('sankalp_brief')}
            className="flex items-center gap-3 cursor-pointer text-left"
            aria-label="SANKALP home"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FF6B35] to-[#1B2A4A] border border-amber-500/40 flex items-center justify-center text-amber-300 font-bold font-serif text-[9px] shadow-md">
              संकल्प
            </div>
            <div className="hidden sm:block">
              <span className="font-display font-extrabold text-[15px] text-white tracking-tight block leading-none">SANKALP</span>
              <span className="text-[10px] text-slate-300 font-mono block mt-0.5">{t('tagline', language)}</span>
            </div>
          </button>

          <button
            onClick={onOpenSearch}
            className="hidden md:flex items-center gap-2.5 w-full max-w-sm px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white/45 text-[13px] hover:border-white/25 hover:text-white/70 transition-colors"
            aria-label="Search modes and states"
          >
            <Search className="w-4 h-4" />
            <span className="flex-1 text-left">Search modes, states…</span>
            <kbd className="text-[10px] font-mono border border-white/15 rounded px-1.5 py-0.5">⌘K</kbd>
          </button>

          <div className="flex items-center gap-2">
            <button onClick={onOpenSearch} className="md:hidden p-2 rounded-xl border border-white/15 text-white/70" aria-label="Search">
              <Search className="w-4 h-4" />
            </button>
            <span className="hidden xl:inline-flex px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px] font-mono font-bold border border-emerald-500/30">
              {t('verified', language)}
            </span>
            <button
              onClick={() => setIsTallyModalOpen(true)}
              className="btn-secondary text-xs py-1.5 px-3 border-amber-500/40 text-amber-300 flex items-center gap-1.5"
              aria-label="Sync Tally"
            >
              <Database className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden lg:inline">Tally Sync</span>
            </button>

            <label className="flex items-center gap-2 bg-black/40 border border-white/15 px-2.5 py-1.5 rounded-xl text-xs font-medium">
              <Globe2 className="w-3.5 h-3.5 text-[#FF6B35]" aria-hidden="true" />
              <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as IndianLanguage)}
                className="bg-transparent text-white font-bold focus:outline-none cursor-pointer text-xs"
                aria-label="Select language"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-slate-900 text-white">
                    {l.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              onClick={() => setIsReportModalOpen(true)}
              className="p-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-300 transition-colors cursor-pointer"
              aria-label="Share report"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <div
              className="hidden sm:flex w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-[#FF6B35] items-center justify-center shadow-md border border-white/20"
              aria-hidden="true"
            >
              <User className="w-4 h-4 text-black" />
            </div>
          </div>
        </div>

        {/* ── Navigation row: categories, then the active category's modes ── */}
        <nav
          aria-label="Analytics modes"
          className="h-[44px] px-4 md:px-6 flex items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-white/5"
        >
          {SANKALP_31_CATEGORIES.map((cat) => {
            const isActive = cat.id === activeCategory.id;
            return (
              <button
                key={cat.id}
                onClick={() => !isActive && onModeChange(cat.modes[0].id)}
                className={`relative shrink-0 px-3 py-1 rounded-lg text-[11.5px] font-bold transition-colors cursor-pointer ${
                  isActive ? 'text-white' : 'text-white/55 hover:text-white hover:bg-white/5'
                }`}
                aria-current={isActive ? 'true' : undefined}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-category-pill"
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] shadow-[0_0_18px_rgba(255,107,53,0.35)]"
                    transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                  />
                )}
                <span className="relative">{t(cat.labelKey, language)}</span>
              </button>
            );
          })}

          <span className="shrink-0 w-px h-5 bg-white/15 mx-1.5" aria-hidden="true" />

          {activeCategory.modes.map((m) => {
            const isActive = m.id === currentMode;
            return (
              <button
                key={m.id}
                ref={isActive ? activeModeRef : undefined}
                onClick={() => onModeChange(m.id)}
                className={`shrink-0 px-3 py-1 rounded-lg text-[11.5px] font-semibold border transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#FF6B35]/60 bg-[#FF6B35]/15 text-white'
                    : 'border-white/10 text-white/60 hover:text-white hover:border-white/25'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {t(m.labelKey, language)}
              </button>
            );
          })}
        </nav>
      </header>

      <LiveTallySyncModal isOpen={isTallyModalOpen} onClose={() => setIsTallyModalOpen(false)} />
      <ReportDispatcherModal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} />
    </>
  );
});
