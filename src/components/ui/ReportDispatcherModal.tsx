'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Download, MessageSquare, Clock, X, Send } from 'lucide-react';
import { ALL_INDIA_STATES } from '../../lib/indianStates';
import { useEscapeKey } from '../../hooks/useEscapeKey';

interface ReportDispatcherModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function buildSummaryText() {
  const total = ALL_INDIA_STATES.reduce((s, x) => s + x.revenueCr, 0);
  const top = [...ALL_INDIA_STATES].sort((a, b) => b.revenueCr - a.revenueCr).slice(0, 3);
  return [
    '*SANKALP Daily Executive Brief*',
    `Total revenue (36 States/UTs): ₹${Math.round(total).toLocaleString('en-IN')} Cr`,
    'Top states:',
    ...top.map((s, i) => `${i + 1}. ${s.name} — ₹${s.revenueCr.toLocaleString('en-IN')} Cr (+${s.growthYoY}% YoY)`),
  ].join('\n');
}

function downloadStatesCsv() {
  const header = ['State', 'Code', 'GST Code', 'Revenue (Cr)', 'Growth YoY %', 'GST Filing %', 'UPI Share %', 'Top City'];
  const rows = ALL_INDIA_STATES.map((s) => [s.name, s.code, s.gstCode, s.revenueCr, s.growthYoY, s.gstFilingRate, s.upiSharePct, s.topCity]);
  const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `SANKALP_State_Brief_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function ReportDispatcherModal({ isOpen, onClose }: ReportDispatcherModalProps) {
  useEscapeKey(isOpen, onClose);

  const handleSendWhatsapp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(buildSummaryText())}`, '_blank', 'noopener,noreferrer');
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Report dispatcher"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-card max-w-lg w-full p-6 space-y-6 bg-[#0A0E1A] border border-emerald-500/40 relative shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white font-heading">WHATSAPP & REPORT DISPATCHER</h3>
              <span className="text-xs text-slate-300 font-mono">Daily Board Pack • State-wise CSV export</span>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 font-mono text-xs">
          <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-slate-300">
              <span>Auto-Schedule:</span>
              <span className="text-amber-300 font-bold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Everyday at 08:00 AM IST
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span>Contents:</span>
              <span className="text-white font-bold">Revenue + Top 3 States</span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span>Export:</span>
              <span className="text-cyan-300 font-bold">36 States/UTs · CSV</span>
            </div>
          </div>

          <pre className="p-3 rounded-xl bg-black/30 border border-white/10 text-[11px] text-slate-300 whitespace-pre-wrap">
            {buildSummaryText()}
          </pre>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
          <button onClick={downloadStatesCsv} className="btn-secondary text-xs">
            <Download className="w-3.5 h-3.5" /> Download CSV
          </button>
          <button onClick={handleSendWhatsapp} className="btn-primary text-xs">
            <Send className="w-3.5 h-3.5" /> Share on WhatsApp
          </button>
        </div>
      </motion.div>
    </div>
  );
}
