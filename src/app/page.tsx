'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import { BackgroundCanvas } from '../components/ui/BackgroundCanvas';
import { AshokChakraLoader } from '../components/ui/AshokChakraLoader';
import { SankalpHeader31 } from '../components/SankalpHeader31';
import { ExecutiveSuiteView } from '../components/modes/ExecutiveSuiteView';
import { CommandPalette } from '../components/ui/CommandPalette';
import { StateDrawer } from '../components/ui/StateDrawer';
import { AppActionsContext } from '../lib/appActions';
import { Mode31Id, IndianLanguage, categoryOf, isModeId } from '../types/sankalp31';

const ModeLoading = () => (
  <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 space-y-6" role="status" aria-label="Loading">
    <div className="skeleton h-16 w-80 max-w-full" />
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-32" />)}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="skeleton h-72" />
      <div className="skeleton h-72" />
    </div>
  </div>
);

// Each mode is code-split; the loaders are kept so chunks can be prefetched on idle.
const loaders = {
  vision: () => import('../components/SankalpVisionMode').then((m) => m.SankalpVisionMode),
  dashboard: () => import('../components/modes/ModeDashboardView').then((m) => m.ModeDashboardView),
  yugantar: () => import('../components/modes/YugantarSimulator').then((m) => m.YugantarSimulator),
};

const SankalpVisionMode = dynamic(loaders.vision, { ssr: false, loading: ModeLoading });
const ModeDashboardView = dynamic(loaders.dashboard, { ssr: false, loading: ModeLoading });
const YugantarSimulator = dynamic(loaders.yugantar, { ssr: false, loading: ModeLoading });

const DEFAULT_MODE: Mode31Id = 'sankalp_brief';
const LANGUAGE_KEY = 'sankalp:language';
const LANGUAGES: IndianLanguage[] = ['EN', 'HI', 'GU', 'MR', 'BN', 'TA'];

function modeFromHash(): Mode31Id {
  const hash = window.location.hash.slice(1);
  return isModeId(hash) ? hash : DEFAULT_MODE;
}

export default function SankalpPage() {
  const [currentMode, setCurrentMode] = useState<Mode31Id>(DEFAULT_MODE);
  const [language, setLanguage] = useState<IndianLanguage>('EN');
  const [drawerState, setDrawerState] = useState<string | null>(null);
  const [mapFocus, setMapFocus] = useState<{ code: string; at: number } | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Restore mode from the URL hash (so refresh/back/forward and shared links work) and the saved language
  useEffect(() => {
    setCurrentMode(modeFromHash());
    try {
      const saved = localStorage.getItem(LANGUAGE_KEY) as IndianLanguage | null;
      if (saved && LANGUAGES.includes(saved)) setLanguage(saved);
    } catch {
      // storage unavailable — keep default
    }
    const onHashChange = () => setCurrentMode(modeFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Warm up the other mode chunks once the browser is idle so switching feels instant
  useEffect(() => {
    const prefetch = () => Object.values(loaders).forEach((load) => load().catch(() => {}));
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(prefetch, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(prefetch, 2000);
    return () => clearTimeout(id);
  }, []);

  // ⌘K / Ctrl+K opens the command palette from anywhere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Cursor spotlight on cards: one delegated, rAF-throttled listener instead of one per card
  useEffect(() => {
    let frame = 0;
    let last: PointerEvent | null = null;
    const apply = () => {
      frame = 0;
      const card = (last?.target as Element | null)?.closest?.('.glass-card') as HTMLElement | null;
      if (!card || !last) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${last.clientX - r.left}px`);
      card.style.setProperty('--my', `${last.clientY - r.top}px`);
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  const changeMode = useCallback((mode: Mode31Id) => {
    setCurrentMode(mode);
    // A pending "fly to state" only applies to the next visit of the 3D map
    if (categoryOf(mode).id !== 'spatial_3d') setMapFocus(null);
    if (window.location.hash.slice(1) !== mode) window.history.pushState(null, '', `#${mode}`);
    window.scrollTo({ top: 0 });
  }, []);

  const changeLanguage = useCallback((lang: IndianLanguage) => {
    setLanguage(lang);
    try {
      localStorage.setItem(LANGUAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, []);

  const showStateOnMap = useCallback(
    (code: string) => {
      setDrawerState(null);
      setMapFocus({ code, at: Date.now() });
      changeMode('sankalp_vision_3d');
    },
    [changeMode]
  );

  const actions = useMemo(
    () => ({ language, openState: setDrawerState, showStateOnMap, goToMode: changeMode }),
    [language, showStateOnMap, changeMode]
  );

  const goTo3D = useCallback(() => changeMode('sankalp_vision_3d'), [changeMode]);
  const goToBrief = useCallback(() => changeMode('sankalp_brief'), [changeMode]);
  const openPalette = useCallback(() => setPaletteOpen(true), []);

  const category = categoryOf(currentMode).id;
  const isFullScreen3D = category === 'spatial_3d' && currentMode !== 'yugantar_time_travel';

  const renderMode = () => {
    if (currentMode === 'yugantar_time_travel') return <YugantarSimulator />;
    if (currentMode === 'sankalp_brief' || currentMode === 'boardroom_presentation') {
      return (
        <ExecutiveSuiteView subMode={currentMode} onNavigateTo3D={goTo3D} onExitPresentation={goToBrief} language={language} />
      );
    }
    if (category === 'spatial_3d') {
      return <SankalpVisionMode dhyanOnStart={currentMode === 'dhyan_mode'} focus={mapFocus} />;
    }
    return <ModeDashboardView subMode={currentMode} />;
  };

  return (
    <AppActionsContext.Provider value={actions}>
      <div className="relative min-h-screen bg-[#0A0E1A] text-white font-sans overflow-x-hidden">
        <AshokChakraLoader />
        {/* The 3D view covers the whole viewport, so stop drawing the background behind it */}
        <BackgroundCanvas paused={isFullScreen3D} />
        <SankalpHeader31
          currentMode={currentMode}
          onModeChange={changeMode}
          language={language}
          onLanguageChange={changeLanguage}
          onOpenSearch={openPalette}
        />
        {/* No z-index here: a stacking context would trap full-screen children (e.g. Boardroom) under the header */}
        <main className="relative">
          {/* Note: shared-layout animations (layoutId) inside pages would block this exit; keep those in the header only */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              // The two 3D modes share one scene; keep it mounted when switching between them
              key={isFullScreen3D ? 'spatial' : currentMode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderMode()}
            </motion.div>
          </AnimatePresence>
        </main>

        <StateDrawer code={drawerState} onClose={() => setDrawerState(null)} onShowOnMap={showStateOnMap} />
        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          language={language}
          onSelectMode={changeMode}
          onSelectState={(code) => (isFullScreen3D ? showStateOnMap(code) : setDrawerState(code))}
        />
      </div>
    </AppActionsContext.Provider>
  );
}
