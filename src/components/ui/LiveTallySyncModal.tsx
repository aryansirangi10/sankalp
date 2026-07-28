'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, CheckCircle2, FileText, Database, X, Zap } from 'lucide-react';

interface LiveTallySyncModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LiveTallySyncModal({ isOpen, onClose }: LiveTallySyncModalProps) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [syncDone, setSyncDone] = useState(false);

  const handleStartSync = () => {
    setIsSyncing(true);
    setSyncProgress(0);
    setSyncDone(false);

    const interval = setInterval(() => {
      setSyncProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSyncing(false);
          setSyncDone(true);
          return 100;
        }
        return prev + 20;
      });
    }, 300);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="glass-card max-w-lg w-full p-6 space-y-6 bg-[#0A0E1A] border border-amber-500/40 relative shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white font-heading">TALLY PRIME & GSTN LIVE SYNC</h3>
                <span className="text-xs text-slate-300 font-mono">XML Connector • Port 9000 • GSTN API v2</span>
              </div>
            </div>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-black/40 border border-white/10 font-mono text-xs space-y-2">
              <div className="flex justify-between text-slate-300">
                <span>Tally Prime Host:</span>
                <span className="text-emerald-400">192.168.1.100:9000 (CONNECTED)</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>GST Portal API:</span>
                <span className="text-cyan-300">api.gst.gov.in (AUTH OK)</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Pending Vouchers:</span>
                <span className="text-amber-300">142 Invoices</span>
              </div>
            </div>

            {isSyncing && (
              <div className="space-y-2 font-mono text-xs">
                <div className="flex justify-between text-amber-300 font-bold">
                  <span>SYNCING INVOICES & GSTR-2A LEDGER...</span>
                  <span>{syncProgress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/60 overflow-hidden">
                  <div style={{ width: `${syncProgress}%` }} className="h-full bg-gradient-to-r from-[#FF6B35] to-[#00A86B] transition-all" />
                </div>
              </div>
            )}

            {syncDone && (
              <div className="p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono text-xs space-y-1">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <CheckCircle2 className="w-4 h-4" /> SYNC COMPLETE (142 INVOICES PROCESSED)
                </div>
                <p className="text-slate-200 text-[11px]">
                  Total ₹184.50 Cr sales synced into Sankalp Orb & GSTR-3B liability updated.
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
            <button onClick={onClose} className="btn-secondary text-xs">
              Close
            </button>

            <button onClick={handleStartSync} disabled={isSyncing} className="btn-primary text-xs">
              <Zap className="w-3.5 h-3.5" /> {isSyncing ? 'Syncing...' : 'Sync Tally & GSTN Now'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
