'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface BoardroomPresentationModeProps {
  onExit: () => void;
}

const SLIDES = [
  { title: '1. EXECUTIVE SUMMARY', desc: 'FY 2024-25 Enterprise Overview: ₹12,847 Cr Revenue (+12.5% YoY) with 26.6% EBITDA Margin.' },
  { title: '2. FINANCIAL PERFORMANCE', desc: 'Net Profit: ₹3,421 Cr (+18.3%). EPS growth of ₹42.5 per share.' },
  { title: '3. REGIONAL BREAKDOWN (INDIA)', desc: 'Maharashtra ₹3,247 Cr, Gujarat ₹2,841 Cr, Delhi NCR ₹1,947 Cr lead growth.' },
  { title: '4. PRODUCT PERFORMANCE MATRIX', desc: 'Electronics & FMCG categories drive 68% of total volume.' },
  { title: '5. CUSTOMER INSIGHTS', desc: '12.8 Lakh active customers. 68% digital adoption rate.' },
  { title: '6. DIGITAL TRANSFORMATION', desc: 'UPI transaction volume reaches ₹842 Cr/day via PhonePe and GPay.' },
  { title: '7. COMPETITION ANALYSIS', desc: 'Market leader in Tier-1 & Tier-2 cities with 34% market share.' },
  { title: '8. RISK & OPPORTUNITIES', desc: 'Supply chain optimization reducing logistics costs by 8.4%.' },
  { title: '9. FORWARD OUTLOOK', desc: 'Targeting ₹15,000 Cr revenue in FY 2025-26 with Diwali campaign expansion.' },
  { title: '10. ACTION ITEMS & DECISIONS', desc: 'Board approval for ₹500 Cr Tier-2 distributor credit expansion.' },
];

export function BoardroomPresentationMode({ onExit }: BoardroomPresentationModeProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const slides = SLIDES;
  const next = () => setCurrentSlide((prev) => Math.min(slides.length - 1, prev + 1));
  const prev = () => setCurrentSlide((p) => Math.max(0, p - 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExit();
      else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') next();
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onExit]);

  return (
    <div className="fixed inset-0 z-[55] bg-[#0A0E1A] text-white flex flex-col justify-between p-4 sm:p-8 select-none">
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#FF6B35] flex items-center justify-center font-bold text-black font-serif">
            S
          </div>
          <span className="font-bold text-sm text-[#FF6B35] font-mono">SANKALP BOARDROOM SLIDESHOW</span>
        </div>
        <button
          onClick={onExit}
          aria-label="Exit presentation"
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Slide Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.2 }}
          className="max-w-4xl mx-auto w-full glass-card p-6 sm:p-12 space-y-6 text-center"
        >
          <span className="text-xs font-mono text-amber-400 block tracking-widest uppercase">
            SLIDE {currentSlide + 1} OF {slides.length}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white font-heading">{slides[currentSlide].title}</h2>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-light">{slides[currentSlide].desc}</p>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between border-t border-white/10 pt-4">
        <button
          onClick={prev}
          disabled={currentSlide === 0}
          className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 text-xs font-bold flex items-center gap-2 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" /> Previous Slide
        </button>

        <span className="hidden sm:inline text-xs font-mono text-slate-400">← → to navigate · Esc to exit</span>

        <button
          onClick={next}
          disabled={currentSlide === slides.length - 1}
          className="px-5 py-2.5 rounded-xl bg-[#FF6B35] hover:brightness-110 disabled:opacity-30 text-xs font-bold flex items-center gap-2 text-black cursor-pointer shadow-lg"
        >
          Next Slide <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
