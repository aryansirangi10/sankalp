'use client';

import { createContext, useContext } from 'react';
import type { Mode31Id, IndianLanguage } from '../types/sankalp31';

export interface AppActions {
  language: IndianLanguage;
  /** Open the state detail drawer. */
  openState: (code: string) => void;
  /** Switch to the 3D map and fly the camera to a state. */
  showStateOnMap: (code: string) => void;
  goToMode: (mode: Mode31Id) => void;
}

export const AppActionsContext = createContext<AppActions>({
  language: 'EN',
  openState: () => {},
  showStateOnMap: () => {},
  goToMode: () => {},
});

export const useAppActions = () => useContext(AppActionsContext);
