'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SankalpEngine } from '../engine/SankalpEngine';
import { HEADER_HEIGHT_PX } from './SankalpHeader31';
import { India3DMap } from './spatial/India3DMap';
import { KpiPillars } from './spatial/KpiPillars';
import { AiSwaram } from './spatial/AiSwaram';
import { DhyanMode } from './spatial/DhyanMode';
import { MAP_METRICS, MapMetricId, metricById, metricRange, RAMP_STOPS } from './spatial/mapMetrics';
import { ALL_INDIA_STATES, StateData, GROWTH_COLORS, GrowthBand } from '../lib/indianStates';
import { stateMonthlyRevenue } from '../lib/series';
import { formatCrCompact, formatINRCompact } from '../lib/indianFormatters';
import { useLiveSales } from '../hooks/useLiveSales';
import { useAppActions } from '../lib/appActions';
import { Sparkline } from './charts/Charts';
import { MapPin, TrendingUp, ArrowUpRight, Minus, TrendingDown, RotateCcw, X, Radio, Layers, ChevronRight } from 'lucide-react';

const DEFAULT_KPIS = {
  revenue: '₹12,847 Cr',
  revenueChange: '12.5%',
  profit: '₹3,421 Cr',
  margin: '26.6%',
  customers: '12.8 Lakh',
  digitalPercent: '68%',
  upiShare: '₹842 Cr',
};

const BAND: Record<GrowthBand, { label: string; icon: React.ReactNode }> = {
  HIGH_GROWTH: { label: 'High growth', icon: <TrendingUp className="w-3 h-3" /> },
  OPTIMAL: { label: 'Optimal', icon: <ArrowUpRight className="w-3 h-3" /> },
  MONITOR: { label: 'Monitor', icon: <Minus className="w-3 h-3" /> },
  RECOVERY: { label: 'Recovery', icon: <TrendingDown className="w-3 h-3" /> },
};

const BY_REVENUE = [...ALL_INDIA_STATES].sort((a, b) => b.revenueCr - a.revenueCr).map((s) => s.code);

interface SankalpVisionModeProps {
  dhyanOnStart?: boolean;
  /** Fly to this state when it changes (e.g. from the command palette or state drawer). */
  focus?: { code: string; at: number } | null;
}

export function SankalpVisionMode({ dhyanOnStart = false, focus = null }: SankalpVisionModeProps) {
  const { openState } = useAppActions();
  const [engine, setEngine] = useState<SankalpEngine | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [metric, setMetric] = useState<MapMetricId>('revenue');
  const [hovered, setHovered] = useState<StateData | null>(null);
  const [selected, setSelected] = useState<string | null>(focus?.code ?? null);
  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const { sales, status } = useLiveSales();

  useEffect(() => {
    if (!containerRef.current) return;
    let eng: SankalpEngine;
    try {
      eng = new SankalpEngine(containerRef.current, 'map');
    } catch (err) {
      console.error('WebGL initialisation failed', err);
      setWebglError(true);
      return;
    }
    setEngine(eng);
    return () => {
      eng.destroy();
      setEngine(null);
    };
  }, []);

  useEffect(() => {
    if (focus) setSelected(focus.code);
  }, [focus]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSelected(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const onHover = useCallback((s: StateData | null) => setHovered(s), []);
  const onSelect = useCallback((code: string | null) => setSelected(code), []);

  const m = metricById(metric);
  const range = metricRange(m);
  const sel = selected ? ALL_INDIA_STATES.find((s) => s.code === selected) ?? null : null;

  return (
    <div className="fixed inset-0 z-0 bg-[#030810] select-none" style={{ top: HEADER_HEIGHT_PX }}>
      <div ref={containerRef} className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing" />

      {engine && (
        <India3DMap
          engine={engine}
          metric={metric}
          selectedCode={selected}
          liveSale={sales[0] ?? null}
          onHover={onHover}
          onSelect={onSelect}
          tooltipRef={tooltipRef}
        />
      )}

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-white/60">
          The 3D view needs WebGL, which isn&apos;t available in this browser. Try enabling hardware acceleration.
        </div>
      )}

      <KpiPillars kpiData={DEFAULT_KPIS} />

      {/* ── Cursor tooltip (positioned by India3DMap, content from React) ── */}
      <div
        ref={tooltipRef}
        className="absolute left-0 top-0 z-40 pointer-events-none transition-opacity duration-150"
        style={{ opacity: hovered && hovered.code !== selected ? 1 : 0 }}
      >
        {hovered && (
          <div className="w-[260px] rounded-xl bg-[#060a1a]/95 border border-white/12 shadow-[0_16px_40px_rgba(0,0,0,0.6)] p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display font-bold text-white text-[15px] leading-tight">{hovered.name}</p>
                <p className="text-[11px] text-white/45">{hovered.nameHi} · {hovered.isUT ? 'UT' : 'State'} · #{BY_REVENUE.indexOf(hovered.code) + 1}</p>
              </div>
              <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0" style={{ color: GROWTH_COLORS[hovered.growthBand].text, background: GROWTH_COLORS[hovered.growthBand].bg }}>
                {BAND[hovered.growthBand].icon} {BAND[hovered.growthBand].label}
              </span>
            </div>
            <p className="mt-2 text-[11px] text-white/45">{m.label}</p>
            <p className="font-display font-bold text-2xl text-white leading-none">{m.format(m.value(hovered))}</p>
            <div className="grid grid-cols-3 gap-2 mt-2.5 pt-2.5 border-t border-white/10 text-[11px]">
              <div><p className="text-white/40">Growth</p><p className="font-mono text-white/90">+{hovered.growthYoY}%</p></div>
              <div><p className="text-white/40">GST</p><p className="font-mono text-white/90">{hovered.gstFilingRate}%</p></div>
              <div><p className="text-white/40">UPI</p><p className="font-mono text-white/90">{hovered.upiSharePct}%</p></div>
            </div>
            <p className="text-[10px] text-white/35 mt-2">Click to focus</p>
          </div>
        )}
      </div>

      {/* ── Metric switcher + legend ── */}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.8, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="absolute left-3 sm:left-5 bottom-14 md:bottom-auto md:top-[120px] z-30 w-[200px] rounded-2xl bg-[#060a1a]/90 border border-white/10 p-3 shadow-[0_10px_40px_rgba(0,0,0,0.5)]"
      >
        <p className="flex items-center gap-1.5 text-label mb-2"><Layers className="w-3.5 h-3.5" /> Map metric</p>
        <div role="radiogroup" aria-label="Map metric" className="flex flex-col gap-0.5">
          {MAP_METRICS.map((mm) => (
            <button
              key={mm.id}
              role="radio"
              aria-checked={metric === mm.id}
              onClick={() => setMetric(mm.id)}
              className={`text-left px-2.5 py-1.5 rounded-lg text-[12.5px] font-semibold border transition-colors duration-300 ${metric === mm.id ? 'text-white bg-[#FF6B35]/20 border-[#FF6B35]/40' : 'text-white/55 border-transparent hover:text-white'}`}
            >
              {mm.label}
            </button>
          ))}
        </div>

        <div className="mt-3 pt-3 border-t border-white/10">
          <p className="text-[10.5px] text-white/45 mb-2">{m.description}</p>
          {m.categorical ? (
            <ul className="space-y-1">
              {(Object.keys(BAND) as GrowthBand[]).map((b) => (
                <li key={b} className="flex items-center gap-2 text-[11px] text-white/70">
                  <span className="w-2.5 h-2.5 rounded-sm" style={{ background: GROWTH_COLORS[b].text }} />
                  {BAND[b].icon} {BAND[b].label}
                </li>
              ))}
            </ul>
          ) : (
            <>
              <div className="h-2 rounded-full" style={{ background: `linear-gradient(90deg, ${RAMP_STOPS.join(', ')})` }} />
              <div className="flex justify-between mt-1 text-[10.5px] font-mono text-white/55">
                <span>{m.format(range.min)}</span>
                <span>{m.format(range.max)}</span>
              </div>
              <p className="text-[10px] text-white/35 mt-1">Height and colour both encode the value</p>
            </>
          )}
        </div>

        <button
          onClick={() => setSelected(null)}
          className="mt-3 w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11.5px] font-semibold text-white/60 border border-white/10 hover:text-white hover:border-white/25 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset view
        </button>
      </motion.div>

      {/* ── Right panel: selected state, otherwise live sales ── */}
      <div className="absolute right-3 sm:right-5 top-[120px] z-30 w-[300px] max-w-[calc(100vw-24px)] hidden md:block">
        <AnimatePresence mode="wait">
          {sel ? (
            <motion.aside
              key={sel.code}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl bg-[#060a1a]/95 border border-white/10 p-4 shadow-[0_10px_40px_rgba(0,0,0,0.5)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-label">#{BY_REVENUE.indexOf(sel.code) + 1} by revenue · GST {sel.gstCode}</p>
                  <h2 className="font-display text-2xl font-bold text-white mt-0.5">{sel.name}</h2>
                  <p className="text-[12px] text-white/45 flex items-center gap-1"><MapPin className="w-3 h-3" /> {sel.topCity} · {sel.topProduct}</p>
                </div>
                <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white" aria-label="Clear selection">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-3">
                {[
                  ['Revenue', formatCrCompact(sel.revenueCr)],
                  ['Growth', `+${sel.growthYoY}%`],
                  ['EBITDA', `${sel.ebitdaMargin}%`],
                  ['GST filing', `${sel.gstFilingRate}%`],
                  ['UPI share', `${sel.upiSharePct}%`],
                  ['Retailers', sel.activeRetailers.toLocaleString('en-IN')],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-white/[0.04] px-2.5 py-2">
                    <p className="text-[10px] text-white/40">{k}</p>
                    <p className="font-mono text-[13px] text-white font-semibold">{v}</p>
                  </div>
                ))}
              </div>
              <p className="text-[10.5px] text-white/40 mt-3 mb-1">Monthly revenue, FY25</p>
              <Sparkline values={stateMonthlyRevenue(sel).map((p) => p.value)} height={40} />
              <button onClick={() => openState(sel.code)} className="btn-primary w-full justify-center mt-3 text-xs">
                Full state profile <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </motion.aside>
          ) : (
            <motion.aside
              key="live"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ delay: 0.9, duration: 0.4 }}
              className="rounded-2xl bg-[#060a1a]/90 border border-white/10 p-3.5 shadow-[0_10px_40px_rgba(0,0,0,0.5)]"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="flex items-center gap-1.5 text-label"><Radio className="w-3.5 h-3.5 text-[#FF8C5A]" /> Live sales</p>
                {status === 'live' ? <span className="badge-success"><span className="live-dot" /> LIVE</span> : <span className="badge-warning">{status === 'connecting' ? 'Connecting' : 'Offline'}</span>}
              </div>
              <ul className="space-y-1">
                {sales.slice(0, 5).map((s) => (
                  <li key={s.timestamp} className="row-flash flex items-center justify-between rounded-lg px-2 py-1.5 text-[12px]">
                    <span className="text-white/85">{s.city}</span>
                    <span className="font-mono text-[#FF8C5A] font-semibold">{formatINRCompact(s.amountINR)}</span>
                  </li>
                ))}
                {sales.length === 0 && <li className="text-[11px] text-white/35 py-3 text-center">{status === 'offline' ? 'Backend offline' : 'Waiting for sales…'}</li>}
              </ul>
              <p className="text-[10px] text-white/35 mt-2">Each sale fires a beam at its city on the map.</p>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Controls hint + data credit */}
      <footer className="absolute bottom-3 left-3 sm:left-5 z-30 pointer-events-none text-[10px] text-white/35 hidden md:flex gap-4">
        <span>Drag to rotate · Right-drag to pan · Scroll to zoom · Click a state · D for Dhyan</span>
        <span>Boundaries © DataMeet (CC BY 4.0)</span>
      </footer>

      <AiSwaram />
      <DhyanMode initialActive={dhyanOnStart} />
    </div>
  );
}
