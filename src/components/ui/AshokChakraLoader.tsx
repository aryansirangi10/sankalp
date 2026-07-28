'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Ashok Chakra 24-Spoke Loading Screen
 */
export function AshokChakraLoader() {
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => setIsLoading(false), 300);
          return 100;
        }
        return prev + 4;
      });
    }, 40);

    return () => clearInterval(timer);
  }, []);

  if (!isLoading) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-[#0A0E1A] flex flex-col items-center justify-center text-center select-none"
      >
        {/* Rotating 24-Spoke Ashok Chakra Wheel */}
        <div className="relative w-24 h-24 mb-6">
          <svg className="w-full h-full animate-spin" style={{ animationDuration: '4s' }} viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#FF6B35" strokeWidth="2" />
            <circle cx="50" cy="50" r="10" fill="none" stroke="#FF6B35" strokeWidth="2" />
            {Array.from({ length: 24 }).map((_, i) => {
              const angle = (i * 360) / 24;
              const rad = (angle * Math.PI) / 180;
              const x1 = 50 + Math.cos(rad) * 10;
              const y1 = 50 + Math.sin(rad) * 10;
              const x2 = 50 + Math.cos(rad) * 45;
              const y2 = 50 + Math.sin(rad) * 45;
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FF6B35" strokeWidth="1.5" />;
            })}
          </svg>
        </div>

        {/* Text & Progress */}
        <h3 className="text-xl font-extrabold text-white tracking-widest uppercase font-mono mb-1">
          SANKALP • संकल्प
        </h3>
        <p className="text-xs text-amber-300 font-mono mb-4">
          Sankalp taiyaar ho raha hai... (संकल्प तैयार हो रहा है...)
        </p>

        {/* 3-Second Progress Bar */}
        <div className="w-64 h-1.5 rounded-full bg-black/60 border border-white/10 overflow-hidden">
          <motion.div
            style={{ width: `${progress}%` }}
            className="h-full bg-gradient-to-r from-[#FF6B35] via-white to-[#00A86B] transition-all"
          />
        </div>
        <span className="text-[11px] font-mono text-slate-400 mt-2">{progress}%</span>
      </motion.div>
    </AnimatePresence>
  );
}
