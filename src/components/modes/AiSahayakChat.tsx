'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles } from 'lucide-react';
import { ALL_INDIA_STATES } from '../../lib/indianStates';
import { useAppActions } from '../../lib/appActions';

interface Reply {
  text: string;
  stateCode?: string;
}

/** Rule-based answers over the local dataset (no external AI service is called). */
function answer(query: string): Reply {
  const q = ` ${query.toLowerCase()} `;
  const state = ALL_INDIA_STATES.find((s) => q.includes(s.name.toLowerCase()) || q.includes(` ${s.code.toLowerCase()} `));
  if (state) {
    return {
      text: `${state.name}: ₹${state.revenueCr.toLocaleString('en-IN')} Cr revenue, +${state.growthYoY}% YoY, EBITDA ${state.ebitdaMargin}%, GST filing ${state.gstFilingRate}%, UPI share ${state.upiSharePct}%. Top city ${state.topCity}; best-selling category ${state.topProduct}.`,
      stateCode: state.code,
    };
  }
  if (q.includes('slow') || q.includes('worst') || q.includes('risk')) {
    const low = [...ALL_INDIA_STATES].sort((a, b) => a.growthYoY - b.growthYoY).slice(0, 3);
    return { text: `Slowest-growing: ${low.map((s) => `${s.name} (+${s.growthYoY}%)`).join(', ')}. Consider distributor credit review and festival campaigns there.` };
  }
  if (q.includes('top') || q.includes('best') || q.includes('fast')) {
    const top = [...ALL_INDIA_STATES].sort((a, b) => b.growthYoY - a.growthYoY).slice(0, 3);
    return { text: `Fastest-growing: ${top.map((s) => `${s.name} (+${s.growthYoY}%)`).join(', ')}.` };
  }
  if (q.includes('upi') || q.includes('digital')) {
    const top = [...ALL_INDIA_STATES].sort((a, b) => b.upiSharePct - a.upiSharePct).slice(0, 3);
    return { text: `UPI is 68% of sales nationally (₹842 Cr/day). Highest UPI adoption: ${top.map((s) => `${s.name} ${s.upiSharePct}%`).join(', ')}.` };
  }
  if (q.includes('gst')) return { text: 'Total GST liability ₹3,154 Cr; ITC claimed ₹2,980 Cr (98.6% reconciled). GSTR-3B is up to date; GSTR-9 annual return is due in 18 days.' };
  if (q.includes('diwali') || q.includes('festival')) return { text: 'Diwali drives a 2.8x demand surge; October is the peak revenue month. Electronics and FMCG premium lead the festival uplift.' };
  return { text: 'Try asking about a state (e.g. “Gujarat”), “top states”, “slowest states”, “UPI”, “GST” or “Diwali”.' };
}

const SUGGESTIONS = ['Maharashtra', 'Top states', 'Slowest states', 'UPI adoption', 'GST status', 'Diwali'];

export function AiSahayakChat() {
  const { openState } = useAppActions();
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState<{ q: string; r: Reply }[]>([]);

  const ask = (q: string) => {
    if (!q.trim()) return;
    setHistory((h) => [{ q, r: answer(q) }, ...h].slice(0, 6));
    setQuery('');
  };

  return (
    <div className="space-y-4">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          ask(query);
        }}
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Poochhiye… e.g. 'Gujarat', 'top states', 'GST status'"
          aria-label="Ask AI Sahayak"
          className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#FF6B35]/60"
        />
        <button type="submit" className="btn-primary text-xs">
          <Send className="w-3.5 h-3.5" /> Ask
        </button>
      </form>
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTIONS.map((s) => (
          <button key={s} onClick={() => ask(s)} className="px-2.5 py-1 rounded-full text-[11px] border border-white/10 text-white/60 hover:text-white hover:border-[#FF6B35]/50 transition-colors">
            {s}
          </button>
        ))}
      </div>
      <ul className="space-y-3">
        <AnimatePresence initial={false}>
          {history.map((h, i) => (
            <motion.li key={history.length - i} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
              <p className="text-[12px] text-white/50 text-right">“{h.q}”</p>
              <div className="flex gap-2.5 p-3.5 rounded-xl bg-gradient-to-br from-[#FF6B35]/10 to-violet-500/10 border border-[#FF6B35]/25">
                <Sparkles className="w-4 h-4 text-[#FF8C5A] shrink-0 mt-0.5" />
                <div className="text-[13px] text-white/85 leading-relaxed">
                  {h.r.text}
                  {h.r.stateCode && (
                    <button onClick={() => openState(h.r.stateCode!)} className="block mt-2 text-[12px] font-semibold text-[#FF8C5A] hover:underline">
                      Open state details →
                    </button>
                  )}
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
