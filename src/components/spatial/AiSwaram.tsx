'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, Sparkles, X } from 'lucide-react';

/**
 * AI Sahayak Particle Swarm Overlay & Voice/Text Query Drawer in Hinglish
 */
export function AiSwaram() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState<string | null>(null);

  const handleSend = () => {
    if (!query.trim()) return;

    let reply = 'Sir ji, Maharashtra ne is quarter ₹3,247 Cr ka revenue diya (+18.2% YoY). Mumbai region alone contributed 45%. Bahut badhiya performance! 🎉';
    if (query.toLowerCase().includes('diwali') || query.toLowerCase().includes('fest')) {
      reply = 'Diwali season (Oct-Nov) mein sales 28% surge hui! Consumer Electronics aur FMCG categories ne top growth deliver ki.';
    } else if (query.toLowerCase().includes('gst')) {
      reply = 'Total GST Liability: ₹224.15 Cr. SGST + CGST = ₹112.08 Cr, IGST = ₹112.07 Cr. GSTR-3B filing is up to date!';
    }

    setResponse(reply);
  };

  return (
    <>
      {/* Floating AI Sahayak Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Open Sankalp Sahayak"
        className="fixed bottom-6 right-6 z-40 px-4 py-2.5 rounded-full glass-panel border border-[#FF6B35]/50 text-amber-300 text-xs font-bold flex items-center gap-2 hover:bg-[#FF6B35]/20 transition-all shadow-xl cursor-pointer"
      >
        <Bot className="w-4 h-4 text-[#FF6B35] animate-pulse" />
        <span className="hidden sm:inline">Sankalp Sahayak (AI Swaram)</span>
      </button>

      {/* Query Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-20 right-6 z-40 w-[calc(100vw-3rem)] max-w-sm sm:w-96 glass-panel p-4 border border-[#FF6B35]/40 shadow-2xl space-y-3 bg-[#0A0E1A]/95"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Sparkles className="w-4 h-4 text-[#FF6B35]" /> Sankalp Sahayak (संकल्प सहायक)
              </div>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>

            {response && (
              <div className="p-3 rounded-xl bg-orange-950/40 border border-[#FF6B35]/30 text-xs text-amber-200 leading-relaxed font-sans">
                {response}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Poochhiye... (e.g. 'Maharashtra performance', 'GST status')"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#FF6B35]"
              />
              <button
                onClick={handleSend}
                className="p-2 rounded-xl bg-[#FF6B35] hover:bg-orange-600 text-white transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
