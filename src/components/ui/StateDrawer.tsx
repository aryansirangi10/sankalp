'use client';

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Package, Move3d, TrendingUp, ArrowUpRight, Minus, TrendingDown } from 'lucide-react';
import { ALL_INDIA_STATES, GROWTH_COLORS, GrowthBand } from '../../lib/indianStates';
import { stateMonthlyRevenue, statePrevYearRevenue } from '../../lib/series';
import { formatCrCompact } from '../../lib/indianFormatters';
import { AreaChart } from '../charts/Charts';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { CountUp } from './CountUp';

const BAND_META: Record<GrowthBand, { label: string; icon: React.ReactNode }> = {
  HIGH_GROWTH: { label: 'High growth', icon: <TrendingUp className="w-3 h-3" /> },
  OPTIMAL: { label: 'Optimal', icon: <ArrowUpRight className="w-3 h-3" /> },
  MONITOR: { label: 'Monitor', icon: <Minus className="w-3 h-3" /> },
  RECOVERY: { label: 'Recovery', icon: <TrendingDown className="w-3 h-3" /> },
};

const avg = (f: (s: (typeof ALL_INDIA_STATES)[number]) => number) => ALL_INDIA_STATES.reduce((a, s) => a + f(s), 0) / ALL_INDIA_STATES.length;
const NATIONAL = {
  growth: avg((s) => s.growthYoY),
  ebitda: avg((s) => s.ebitdaMargin),
  gst: avg((s) => s.gstFilingRate),
  upi: avg((s) => s.upiSharePct),
};
const BY_REVENUE = [...ALL_INDIA_STATES].sort((a, b) => b.revenueCr - a.revenueCr).map((s) => s.code);

interface StateDrawerProps {
  code: string | null;
  onClose: () => void;
  onShowOnMap?: (code: string) => void;
}

export function StateDrawer({ code, onClose, onShowOnMap }: StateDrawerProps) {
  const st = code ? ALL_INDIA_STATES.find((s) => s.code === code) : undefined;
  useEscapeKey(!!st, onClose);

  const trend = useMemo(() => {
    if (!st) return null;
    const cur = stateMonthlyRevenue(st);
    const prev = statePrevYearRevenue(st);
    return { labels: cur.map((p) => p.label), cur: cur.map((p) => p.value), prev: prev.map((p) => p.value) };
  }, [st]);

  return (
    <AnimatePresence>
      {st && trend && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 z-[70] bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-modal="true"
            aria-label={`${st.name} details`}
            className="fixed top-0 right-0 bottom-0 z-[71] w-full max-w-[480px] bg-[#0b1020] border-l border-white/10 shadow-2xl overflow-y-auto"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 32 }}
          >
            <div className="relative p-6 space-y-6">
              <div className="absolute inset-x-0 top-0 h-40 pointer-events-none" style={{ background: `radial-gradient(80% 100% at 80% 0%, ${GROWTH_COLORS[st.growthBand].bg}, transparent)` }} />

              <header className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-label">{st.isUT ? 'Union Territory' : 'State'} · GST {st.gstCode} · Rank #{BY_REVENUE.indexOf(st.code) + 1} of {ALL_INDIA_STATES.length}</p>
                  <h2 className="font-display text-3xl font-bold text-white mt-1">{st.name}</h2>
                  <p className="text-white/50 text-sm">{st.nameHi}</p>
                </div>
                <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-white/60 hover:text-white" aria-label="Close">
                  <X className="w-5 h-5" />
                </button>
              </header>

              <div className="relative flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold"
                  style={{ color: GROWTH_COLORS[st.growthBand].text, background: GROWTH_COLORS[st.growthBand].bg, border: `1px solid ${GROWTH_COLORS[st.growthBand].border}` }}
                >
                  {BAND_META[st.growthBand].icon} {BAND_META[st.growthBand].label}
                </span>
                <span className="inline-flex items-center gap-1 text-[12px] text-white/60"><MapPin className="w-3.5 h-3.5" /> {st.topCity}</span>
                <span className="inline-flex items-center gap-1 text-[12px] text-white/60"><Package className="w-3.5 h-3.5" /> {st.topProduct}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 rounded-2xl p-4 bg-white/[0.03] border border-white/10">
                  <p className="text-label">FY 2024-25 revenue</p>
                  <p className="font-display text-4xl font-bold text-white mt-1">
                    <CountUp end={st.revenueCr} prefix="₹" suffix=" Cr" decimals={1} />
                  </p>
                  <p className="text-[12px] text-emerald-400 mt-1">+{st.growthYoY}% vs last year</p>
                </div>
                {[
                  { label: 'EBITDA margin', value: st.ebitdaMargin, avg: NATIONAL.ebitda, suffix: '%' },
                  { label: 'GST filing', value: st.gstFilingRate, avg: NATIONAL.gst, suffix: '%' },
                  { label: 'UPI share', value: st.upiSharePct, avg: NATIONAL.upi, suffix: '%' },
                  { label: 'YoY growth', value: st.growthYoY, avg: NATIONAL.growth, suffix: '%' },
                ].map((k) => {
                  const diff = k.value - k.avg;
                  return (
                    <div key={k.label} className="rounded-2xl p-3.5 bg-white/[0.03] border border-white/10">
                      <p className="text-label">{k.label}</p>
                      <p className="font-display text-2xl font-bold text-white mt-1 tabular">{k.value}{k.suffix}</p>
                      <p className={`text-[11px] font-mono mt-0.5 ${diff >= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {diff >= 0 ? '▲' : '▼'} {Math.abs(diff).toFixed(1)} pts vs India avg
                      </p>
                    </div>
                  );
                })}
                <div className="col-span-2 rounded-2xl p-3.5 bg-white/[0.03] border border-white/10 flex items-center justify-between">
                  <p className="text-label">Active retailers</p>
                  <p className="font-display text-xl font-bold text-white tabular">{st.activeRetailers.toLocaleString('en-IN')}</p>
                </div>
              </div>

              <section className="space-y-3">
                <h3 className="font-display font-bold text-white">Monthly revenue — this year vs last</h3>
                <AreaChart
                  labels={trend.labels}
                  series={[
                    { name: 'FY25', values: trend.cur, area: true },
                    { name: 'FY24', values: trend.prev, color: 'rgba(255,255,255,0.45)', dashed: true },
                  ]}
                  height={200}
                  format={(v) => formatCrCompact(v)}
                  markers={{ 6: 'Diwali' }}
                />
              </section>

              {onShowOnMap && (
                <button onClick={() => onShowOnMap(st.code)} className="btn-primary w-full justify-center py-2.5">
                  <Move3d className="w-4 h-4" /> Show on 3D map
                </button>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
