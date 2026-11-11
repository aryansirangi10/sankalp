'use client';

import React from 'react';
import type { Mode31Id } from '../../types/sankalp31';
import { ModeDashboard } from './ModeDashboard';
import { MODE_CONFIGS } from './modeConfigs';

/** Renders any config-driven analytics mode. */
export function ModeDashboardView({ subMode }: { subMode: Mode31Id }) {
  const config = MODE_CONFIGS[subMode];
  if (!config) return <div className="glass-card m-8 p-8 text-center text-slate-300">This mode is not configured yet.</div>;
  return <ModeDashboard config={config} />;
}
