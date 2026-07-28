'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Moon } from 'lucide-react';

/**
 * "Dhyan Mode" (ध्यान) Deep Focus Mode activated by 'D' key
 */
export function DhyanMode() {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'd' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        setIsActive((prev) => !prev);
      }
      if (e.key === 'Escape') setIsActive(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!isActive) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-30 pointer-events-none bg-[#0A0E1A]/90 backdrop-blur-3xl flex flex-col items-center justify-center text-center space-y-4"
      >
        {/* Subtle Om Symbol Background */}
        <div className="text-8xl font-serif text-amber-500/10 font-bold select-none animate-pulse">
          ॐ
        </div>

        <div className="space-y-2">
          <Moon className="w-8 h-8 text-sankalp-sunehra mx-auto animate-pulse" />
          <h3 className="text-2xl font-extrabold text-white tracking-widest uppercase font-mono">
            DHYAN MODE • ध्यान
          </h3>
          <p className="text-xs text-amber-300 font-mono">
            Indian Starry Night • Saptarishi Constellations Active
          </p>
          <span className="text-[11px] text-slate-400 font-mono block mt-2">
            Press 'D' or ESC to return to spatial orbits
          </span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
