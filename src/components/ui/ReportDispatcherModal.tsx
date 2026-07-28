'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Share2, Download, CheckCircle2, MessageSquare, Clock, X, Send } from 'lucide-react';

interface ReportDispatcherModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ReportDispatcherModal({ isOpen, onClose }: ReportDispatcherModalProps) {
  const [sentWhatsapp, setSentWhatsapp] = useState(false);
  const [downloadedPdf, setDownloadedPdf] = useState(false);

  const handleSendWhatsapp = () => {
    setSentWhatsapp(true);
    setTimeout(() => setSentWhatsapp(false), 4000);
  };

  const handleDownloadPdf = () => {
    setDownloadedPdf(true);
    setTimeout(() => setDownloadedPdf(false), 4000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="glass-card max-w-lg w-full p-6 space-y-6 bg-[#0A0E1A] border border-emerald-500/40 relative shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white font-heading">AUTOMATED WHATSAPP & PDF DISPATCHER</h3>
                <span className="text-xs text-slate-300 font-mono">8:00 AM Daily Board Pack • WhatsApp Business API</span>
              </div>
            </div>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer">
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
                <span>Recipients:</span>
                <span className="text-white font-bold">CEO, CFO, Board Members (12 Contacts)</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Format:</span>
                <span className="text-cyan-300 font-bold">Hinglish Summary + PDF Attachment</span>
              </div>
            </div>

            {sentWhatsapp && (
              <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Daily Brief Sent to WhatsApp Executive Group!
              </div>
            )}

            {downloadedPdf && (
              <div className="p-3 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> SANKALP_Executive_Brief_Q4.pdf Generated!
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
            <button onClick={handleDownloadPdf} className="btn-secondary text-xs">
              <Download className="w-3.5 h-3.5" /> Download PDF Pack
            </button>

            <button onClick={handleSendWhatsapp} className="btn-primary text-xs">
              <Send className="w-3.5 h-3.5" /> Send to WhatsApp Now
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
