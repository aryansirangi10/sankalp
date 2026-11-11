'use client';

import React, { useState } from 'react';
import { Mode31Id, IndianLanguage } from '../../types/sankalp31';
import { ALL_INDIA_STATES } from '../../lib/indianStates';
import { BrainCircuit, AlertTriangle, Info, CheckCircle2, Send } from 'lucide-react';

interface BuddhiAiCenterProps {
  subMode: Mode31Id;
  language?: IndianLanguage;
}

const ALERTS: { level: 'high' | 'medium' | 'low'; title: string; detail: string }[] = [
  { level: 'high', title: 'West Bengal growth slowing', detail: 'Projected Q1 growth 6.2% vs 8.5% trailing. Distributor credit aging up 12 days.' },
  { level: 'medium', title: 'GSTR-9 annual return pending', detail: 'Due in 18 days. ITC mismatch of ₹1.4 Cr flagged against GSTR-2B.' },
  { level: 'medium', title: 'Diwali inventory risk — Electronics', detail: 'Forecast demand exceeds Tier-2 warehouse stock by 14% for October.' },
  { level: 'low', title: 'UPI share crossing 70% in Karnataka', detail: 'Consider shifting COD incentives to UPI cashback.' },
];

const LEVEL_STYLE = {
  high: { cls: 'border-red-500/40 text-red-300', icon: <AlertTriangle className="w-4 h-4" /> },
  medium: { cls: 'border-amber-500/40 text-amber-300', icon: <Info className="w-4 h-4" /> },
  low: { cls: 'border-emerald-500/40 text-emerald-300', icon: <CheckCircle2 className="w-4 h-4" /> },
} as const;

/** Rule-based answers over the local dataset (no external AI service is called). */
function answer(query: string): string {
  const q = query.toLowerCase();
  const state = ALL_INDIA_STATES.find((s) => q.includes(s.name.toLowerCase()) || q.includes(s.code.toLowerCase() + ' '));
  if (state) {
    return `${state.name}: ₹${state.revenueCr.toLocaleString('en-IN')} Cr revenue, +${state.growthYoY}% YoY, GST filing ${state.gstFilingRate}%, UPI share ${state.upiSharePct}%. Top city: ${state.topCity}.`;
  }
  if (q.includes('top') || q.includes('best')) {
    const top = [...ALL_INDIA_STATES].sort((a, b) => b.growthYoY - a.growthYoY).slice(0, 3);
    return `Fastest-growing: ${top.map((s) => `${s.name} (+${s.growthYoY}%)`).join(', ')}.`;
  }
  if (q.includes('gst')) return 'Total GST liability ₹3,154 Cr; ITC claimed ₹2,980 Cr (98.6% reconciled). GSTR-3B is up to date.';
  if (q.includes('diwali') || q.includes('festival')) return 'Diwali drives a 2.8x demand surge; October is the peak revenue month of the fiscal year.';
  return 'Try asking about a state (e.g. "Gujarat"), "top states", "GST" or "Diwali".';
}

export function BuddhiAiCenter({ subMode }: BuddhiAiCenterProps) {
  const [query, setQuery] = useState('');
  const [reply, setReply] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-[#0A0E1A] text-slate-100 p-6 space-y-6 max-w-[1600px] mx-auto">
      <div className="glass-panel p-6 border border-white/10 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg text-white uppercase">
              {subMode === 'ai_sahayak' && 'AI SAHAYAK • ASK YOUR BUSINESS DATA'}
              {subMode === 'predictive_alerts' && 'PREDICTIVE ALERTS • EARLY WARNING SIGNALS'}
              {subMode === 'auto_report_generator' && 'AUTO REPORT GENERATOR • SCHEDULED BOARD PACKS'}
            </h2>
            <p className="text-xs text-slate-400">Buddhi intelligence layer over sales, GST and distributor data</p>
          </div>
          <BrainCircuit className="w-5 h-5 text-violet-400" />
        </div>

        {subMode === 'ai_sahayak' && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (query.trim()) setReply(answer(query));
            }}
          >
            <div className="flex gap-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Poochhiye… e.g. 'Gujarat', 'top states', 'GST status'"
                aria-label="Ask AI Sahayak"
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FF6B35]"
              />
              <button type="submit" className="btn-primary text-xs">
                <Send className="w-3.5 h-3.5" /> Ask
              </button>
            </div>
            {reply && (
              <div className="p-4 rounded-xl bg-orange-950/40 border border-[#FF6B35]/30 text-sm text-amber-200 leading-relaxed">
                {reply}
              </div>
            )}
          </form>
        )}

        {subMode === 'predictive_alerts' && (
          <ul className="space-y-2">
            {ALERTS.map((a) => (
              <li key={a.title} className={`p-4 rounded-xl bg-black/40 border ${LEVEL_STYLE[a.level].cls} flex gap-3`}>
                <span className="mt-0.5">{LEVEL_STYLE[a.level].icon}</span>
                <div>
                  <p className="font-bold text-sm">{a.title}</p>
                  <p className="text-xs text-slate-300 mt-0.5">{a.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        )}

        {subMode === 'auto_report_generator' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 font-mono text-xs">
            {[
              { name: 'Daily CEO Brief', when: 'Every day · 08:00 IST', to: 'CEO, CFO' },
              { name: 'Weekly State Review', when: 'Mondays · 09:30 IST', to: 'Regional Heads (8)' },
              { name: 'Monthly GST Pack', when: '15th of month', to: 'Finance & CA Firm' },
            ].map((r) => (
              <div key={r.name} className="p-5 rounded-2xl bg-black/40 border border-violet-500/40 space-y-2">
                <span className="font-bold text-violet-300 uppercase block">{r.name}</span>
                <div className="text-white">{r.when}</div>
                <p className="text-slate-400">Recipients: {r.to}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
