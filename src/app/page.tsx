'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { BackgroundCanvas } from '../components/ui/BackgroundCanvas';
import { AshokChakraLoader } from '../components/ui/AshokChakraLoader';
import { SankalpHeader31 } from '../components/SankalpHeader31';
import { ExecutiveSuiteView } from '../components/modes/ExecutiveSuiteView';
import { Mode31Id, IndianLanguage, categoryOf, isModeId } from '../types/sankalp31';

const ModeLoading = () => (
  <div className="flex items-center justify-center h-[60vh]" role="status" aria-label="Loading">
    <div className="w-8 h-8 rounded-full border-2 border-white/10 border-t-[#FF6B35] animate-spin" />
  </div>
);

// Each mode is code-split; the loaders are kept so chunks can be prefetched on idle.
const loaders = {
  vision: () => import('../components/SankalpVisionMode').then((m) => m.SankalpVisionMode),
  bharat: () => import('../components/modes/BharatDarshanExplorer').then((m) => m.BharatDarshanExplorer),
  kar: () => import('../components/modes/KarTaxationCenter').then((m) => m.KarTaxationCenter),
  vyapar: () => import('../components/modes/VyaparNetworkHub').then((m) => m.VyaparNetworkHub),
  grahak: () => import('../components/modes/GrahakCustomerView').then((m) => m.GrahakCustomerView),
  digital: () => import('../components/modes/DigitalBharatView').then((m) => m.DigitalBharatView),
  udyam: () => import('../components/modes/UdyamMsmeCenter').then((m) => m.UdyamMsmeCenter),
  buddhi: () => import('../components/modes/BuddhiAiCenter').then((m) => m.BuddhiAiCenter),
  tyohar: () => import('../components/modes/TyoharFestivalCenter').then((m) => m.TyoharFestivalCenter),
  yugantar: () => import('../components/modes/YugantarSimulator').then((m) => m.YugantarSimulator),
};

const SankalpVisionMode = dynamic(loaders.vision, { ssr: false, loading: ModeLoading });
const BharatDarshanExplorer = dynamic(loaders.bharat, { ssr: false, loading: ModeLoading });
const KarTaxationCenter = dynamic(loaders.kar, { ssr: false, loading: ModeLoading });
const VyaparNetworkHub = dynamic(loaders.vyapar, { ssr: false, loading: ModeLoading });
const GrahakCustomerView = dynamic(loaders.grahak, { ssr: false, loading: ModeLoading });
const DigitalBharatView = dynamic(loaders.digital, { ssr: false, loading: ModeLoading });
const UdyamMsmeCenter = dynamic(loaders.udyam, { ssr: false, loading: ModeLoading });
const BuddhiAiCenter = dynamic(loaders.buddhi, { ssr: false, loading: ModeLoading });
const TyoharFestivalCenter = dynamic(loaders.tyohar, { ssr: false, loading: ModeLoading });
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

  const changeMode = useCallback((mode: Mode31Id) => {
    setCurrentMode(mode);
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

  const goTo3D = useCallback(() => changeMode('sankalp_vision_3d'), [changeMode]);
  const goToBrief = useCallback(() => changeMode('sankalp_brief'), [changeMode]);

  const category = categoryOf(currentMode).id;
  const isFullScreen3D = category === 'spatial_3d' && currentMode !== 'yugantar_time_travel';

  const renderMode = () => {
    if (currentMode === 'yugantar_time_travel') {
      return <YugantarSimulator />;
    }

    switch (category) {
      case 'executive':
        return (
          <ExecutiveSuiteView
            subMode={currentMode}
            onNavigateTo3D={goTo3D}
            onExitPresentation={goToBrief}
            language={language}
          />
        );
      case 'spatial_3d':
        return <SankalpVisionMode dhyanOnStart={currentMode === 'dhyan_mode'} />;
      case 'bharat_darshan':
        return <BharatDarshanExplorer subMode={currentMode} language={language} />;
      case 'kar_taxation':
        return <KarTaxationCenter subMode={currentMode} language={language} />;
      case 'vyapar_network':
        return <VyaparNetworkHub subMode={currentMode} language={language} />;
      case 'grahak_customer':
        return <GrahakCustomerView subMode={currentMode} language={language} />;
      case 'digital_bharat':
        return <DigitalBharatView subMode={currentMode} language={language} />;
      case 'udyam_msme':
        return <UdyamMsmeCenter subMode={currentMode} language={language} />;
      case 'buddhi_ai':
        return <BuddhiAiCenter subMode={currentMode} language={language} />;
      case 'tyohar_festival':
        return <TyoharFestivalCenter subMode={currentMode} language={language} />;
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0A0E1A] select-none text-white font-sans overflow-x-hidden">
      <AshokChakraLoader />
      {/* The 3D view covers the whole viewport, so stop drawing the background behind it */}
      <BackgroundCanvas paused={isFullScreen3D} />
      <SankalpHeader31
        currentMode={currentMode}
        onModeChange={changeMode}
        language={language}
        onLanguageChange={changeLanguage}
      />
      <main className="relative z-10">{renderMode()}</main>
    </div>
  );
}
