'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { BackgroundCanvas } from '../components/ui/BackgroundCanvas';
import { AshokChakraLoader } from '../components/ui/AshokChakraLoader';
import { SankalpHeader31 } from '../components/SankalpHeader31';
import { ExecutiveSuiteView } from '../components/modes/ExecutiveSuiteView';
import { Mode31Id, IndianLanguage, SANKALP_31_CATEGORIES } from '../types/sankalp31';
import { t } from '../lib/translations';

const SankalpVisionMode = dynamic(() => import('../components/SankalpVisionMode').then(mod => mod.SankalpVisionMode), { ssr: false });
const BharatDarshanExplorer = dynamic(() => import('../components/modes/BharatDarshanExplorer').then(mod => mod.BharatDarshanExplorer), { ssr: false });
const KarTaxationCenter = dynamic(() => import('../components/modes/KarTaxationCenter').then(mod => mod.KarTaxationCenter), { ssr: false });
const VyaparNetworkHub = dynamic(() => import('../components/modes/VyaparNetworkHub').then(mod => mod.VyaparNetworkHub), { ssr: false });
const DigitalBharatView = dynamic(() => import('../components/modes/DigitalBharatView').then(mod => mod.DigitalBharatView), { ssr: false });
const UdyamMsmeCenter = dynamic(() => import('../components/modes/UdyamMsmeCenter').then(mod => mod.UdyamMsmeCenter), { ssr: false });
const TyoharFestivalCenter = dynamic(() => import('../components/modes/TyoharFestivalCenter').then(mod => mod.TyoharFestivalCenter), { ssr: false });
const YugantarSimulator = dynamic(() => import('../components/modes/YugantarSimulator').then(mod => mod.YugantarSimulator), { ssr: false });

export default function SankalpPage() {
  const [currentMode, setCurrentMode] = useState<Mode31Id>('sankalp_brief');
  const [language, setLanguage] = useState<IndianLanguage>('EN');

  const activeCategory = SANKALP_31_CATEGORIES.find((cat) =>
    cat.modes.some((m) => m.id === currentMode)
  );

  const renderMode = () => {
    if (currentMode === 'yugantar_time_travel') {
      return <YugantarSimulator />;
    }

    switch (activeCategory?.id) {
      case 'executive':
        return (
          <ExecutiveSuiteView
            subMode={currentMode}
            onNavigateTo3D={() => setCurrentMode('sankalp_vision_3d')}
            language={language}
          />
        );
      case 'spatial_3d':
        return <SankalpVisionMode />;
      case 'bharat_darshan':
        return <BharatDarshanExplorer subMode={currentMode} language={language} />;
      case 'kar_taxation':
        return <KarTaxationCenter subMode={currentMode} language={language} />;
      case 'vyapar_network':
        return <VyaparNetworkHub subMode={currentMode} language={language} />;
      case 'digital_bharat':
        return <DigitalBharatView subMode={currentMode} language={language} />;
      case 'udyam_msme':
        return <UdyamMsmeCenter subMode={currentMode} language={language} />;
      case 'tyohar_festival':
        return <TyoharFestivalCenter subMode={currentMode} language={language} />;
      default:
        return (
          <div className="glass-card m-8 p-8 text-center text-slate-300">
            {t('comingSoon', language)}
          </div>
        );
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0A0E1A] select-none text-white font-sans overflow-x-hidden">
      <AshokChakraLoader />
      <BackgroundCanvas />
      <SankalpHeader31
        currentMode={currentMode}
        onModeChange={setCurrentMode}
        language={language}
        onLanguageChange={setLanguage}
      />
      <main className="relative z-10">{renderMode()}</main>
    </div>
  );
}
