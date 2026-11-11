'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SPOKES = Array.from({ length: 24 }, (_, i) => {
  const rad = (i * 15 * Math.PI) / 180;
  return {
    x1: 50 + Math.cos(rad) * 10,
    y1: 50 + Math.sin(rad) * 10,
    x2: 50 + Math.cos(rad) * 45,
    y2: 50 + Math.sin(rad) * 45,
  };
});

const SPLASH_MS = 700;
const SEEN_KEY = 'sankalp:splash-seen';

/**
 * Ashok Chakra 24-spoke splash screen.
 * Shown briefly once per browser session; progress is a CSS animation so it costs no re-renders.
 */
export function AshokChakraLoader() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === '1';
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      // storage unavailable (private mode) — just show the splash
    }
    if (seen) {
      setIsLoading(false);
      return;
    }
    const timer = setTimeout(() => setIsLoading(false), SPLASH_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
          className="fixed inset-0 z-[100] bg-[#0A0E1A] flex flex-col items-center justify-center text-center select-none"
          role="status"
          aria-label="Loading SANKALP"
        >
          <div className="relative w-24 h-24 mb-6">
            <svg className="w-full h-full animate-spin" style={{ animationDuration: '4s' }} viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#FF6B35" strokeWidth="2" />
              <circle cx="50" cy="50" r="10" fill="none" stroke="#FF6B35" strokeWidth="2" />
              {SPOKES.map((s, i) => (
                <line key={i} {...s} stroke="#FF6B35" strokeWidth="1.5" />
              ))}
            </svg>
          </div>

          <h3 className="text-xl font-extrabold text-white tracking-widest uppercase font-mono mb-1">
            SANKALP • संकल्प
          </h3>
          <p className="text-xs text-amber-300 font-mono mb-4">
            Sankalp taiyaar ho raha hai... (संकल्प तैयार हो रहा है...)
          </p>

          <div className="w-64 h-1.5 rounded-full bg-black/60 border border-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#FF6B35] via-white to-[#00A86B] splash-progress"
              style={{ animationDuration: `${SPLASH_MS}ms` }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
