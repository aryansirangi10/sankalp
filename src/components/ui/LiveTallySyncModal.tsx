'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Database, X, Zap, AlertTriangle } from 'lucide-react';
import { fetchJson } from '../../lib/api';
import { TallySyncResult, TallySyncResultSchema } from '../../lib/schemas';
import { useEscapeKey } from '../../hooks/useEscapeKey';

interface LiveTallySyncModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MIN_SYNC_MS = 1200; // keep the progress bar readable even when the API is instant

export function LiveTallySyncModal({ isOpen, onClose }: LiveTallySyncModalProps) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [result, setResult] = useState<TallySyncResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  useEscapeKey(isOpen, onClose);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleStartSync = async () => {
    setIsSyncing(true);
    setResult(null);
    setError(null);
    const started = Date.now();
    try {
      const data = await fetchJson('/api/sync/tally', TallySyncResultSchema, { method: 'POST', timeoutMs: 8000 });
      await new Promise((r) => setTimeout(r, Math.max(0, MIN_SYNC_MS - (Date.now() - started))));
      if (mountedRef.current) setResult(data);
    } catch {
      if (mountedRef.current) setError('Backend unreachable — start the SANKALP API on port 4001 and retry.');
    } finally {
      if (mountedRef.current) setIsSyncing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Tally Prime and GSTN live sync"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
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
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-black/40 border border-white/10 font-mono text-xs space-y-2">
            <div className="flex justify-between text-slate-300">
              <span>Tally Prime Host:</span>
              <span className="text-emerald-400">192.168.1.100:9000</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>GST Portal API:</span>
              <span className="text-cyan-300">api.gst.gov.in</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Last Sync:</span>
              <span className="text-amber-300">
                {result ? new Date(result.syncTimestamp).toLocaleTimeString('en-IN') : '—'}
              </span>
            </div>
          </div>

          {isSyncing && (
            <div className="space-y-2 font-mono text-xs">
              <div className="text-amber-300 font-bold">SYNCING INVOICES & GSTR-2A LEDGER...</div>
              <div className="w-full h-2 rounded-full bg-black/60 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#FF6B35] to-[#00A86B] splash-progress"
                  style={{ animationDuration: `${MIN_SYNC_MS}ms` }}
                />
              </div>
            </div>
          )}

          {result && (
            <div className="p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono text-xs space-y-1">
              <div className="flex items-center gap-2 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" /> SYNC COMPLETE ({result.invoicesSynced} INVOICES)
              </div>
              <p className="text-slate-200 text-[11px]">
                ₹{result.totalAmountSyncedCr.toLocaleString('en-IN')} Cr synced · GST reconciled {result.gstReconciledPercent}%
              </p>
              <p className="text-slate-400 text-[10px]">{result.message}</p>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 font-mono text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-px" /> {error}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
          <button onClick={onClose} className="btn-secondary text-xs">
            Close
          </button>
          <button onClick={handleStartSync} disabled={isSyncing} className="btn-primary text-xs disabled:opacity-60">
            <Zap className="w-3.5 h-3.5" /> {isSyncing ? 'Syncing...' : 'Sync Tally & GSTN Now'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
