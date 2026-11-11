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

  // Boardroom presentation (investor relations is a config-driven dashboard routed by the page)
  return <BoardroomPresentationMode onExit={onExitPresentation} />;
}
