'use client';

import React, { useState, useMemo, useEffect, useDeferredValue, memo } from 'react';
import { motion } from 'framer-motion';
import { CountUp } from './ui/CountUp';
import { IndianLanguage } from '../types/sankalp31';
import { t } from '../lib/translations';
import { ALL_INDIA_STATES, GROWTH_COLORS, GrowthBand, StateData } from '../lib/indianStates';
import { useLiveSales } from '../hooks/useLiveSales';
import { Sparkles, ArrowUpRight, CheckCircle2, Move3d, Search, TrendingUp, TrendingDown, Minus, Radio } from 'lucide-react';

interface SankalpBriefModeProps {
  onNavigateTo3D: () => void;
  language?: IndianLanguage;
}

const BAND_LABELS: Record<GrowthBand, string> = {
  HIGH_GROWTH: 'HIGH GROWTH',
  OPTIMAL: 'OPTIMAL',
  MONITOR: 'MONITOR',
  RECOVERY: 'RECOVERY',
};

const BAND_ICONS: Record<GrowthBand, React.ReactNode> = {
  HIGH_GROWTH: <TrendingUp  className="w-3 h-3" />,
  OPTIMAL:     <ArrowUpRight className="w-3 h-3" />,
  MONITOR:     <Minus        className="w-3 h-3" />,
  RECOVERY:    <TrendingDown className="w-3 h-3" />,
};

// Static dataset → compute once at module load, not on every render
const TOTALS = {
  states: ALL_INDIA_STATES.filter((x) => !x.isUT).length,
  uts: ALL_INDIA_STATES.filter((x) => x.isUT).length,
  highGrowth: ALL_INDIA_STATES.filter((x) => x.growthBand === 'HIGH_GROWTH').length,
  avgGst: ALL_INDIA_STATES.reduce((s, x) => s + x.gstFilingRate, 0) / ALL_INDIA_STATES.length,
  totalRetailers: ALL_INDIA_STATES.reduce((s, x) => s + x.activeRetailers, 0),
};

const SEARCH_INDEX = new Map(
  ALL_INDIA_STATES.map((s) => [s.code, `${s.name} ${s.topCity}`.toLowerCase() + ' ' + s.nameHi])
);

const MONTHLY_REVENUE = [
  { m: 'Apr', r: 72 }, { m: 'May', r: 75 }, { m: 'Jun', r: 79 }, { m: 'Jul', r: 77 },
  { m: 'Aug', r: 83 }, { m: 'Sep', r: 88 }, { m: 'Oct', r: 100, label: 'Diwali' }, { m: 'Nov', r: 92 },
  { m: 'Dec', r: 86 }, { m: 'Jan', r: 84 }, { m: 'Feb', r: 90 }, { m: 'Mar', r: 98, label: 'Holi' },
];

const kpiContainer = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const kpiItem      = { hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

/** Typewriter isolated in its own component so each tick re-renders only this text. */
const TypewriterText = memo(function TypewriterText({ text }: { text: string }) {
  const [typedIdx, setTypedIdx] = useState(0);

  useEffect(() => {
    setTypedIdx(0);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedIdx(text.length);
      return;
    }
    const timer = setInterval(() => {
      setTypedIdx((i) => {
        if (i >= text.length) clearInterval(timer);
        return Math.min(text.length, i + 2);
      });
    }, 30);
    return () => clearInterval(timer);
  }, [text]);

  return (
    <p className="text-[15px] leading-relaxed text-white/90 font-medium tracking-wide min-h-[48px]"
       style={{ fontFamily: 'var(--font-hindi)' }}
       aria-label={text}>
      &ldquo;{text.slice(0, typedIdx)}&rdquo;
      {typedIdx < text.length && (
        <span className="inline-block w-[2px] h-4 bg-[#FF6B35] ml-1 align-middle animate-pulse" />
      )}
    </p>
  );
});

/** Real-time sales from the backend WebSocket stream. */
const LiveSalesFeed = memo(function LiveSalesFeed({ language }: { language: IndianLanguage }) {
  const { sales, status } = useLiveSales();

  return (
    <div className="glass-card p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-white text-base flex items-center gap-2">
          <Radio className="w-4 h-4 text-[#FF6B35]" /> {t('liveSales', language)}
        </h3>
        {status === 'live' ? (
          <span className="badge-success"><span className="live-dot" /> LIVE</span>
        ) : (
          <span className="badge-warning">{t(status === 'connecting' ? 'liveConnecting' : 'liveOffline', language)}</span>
        )}
      </div>
      <ul className="flex flex-col gap-1.5 min-h-[180px]" aria-live="polite">
        {sales.map((sale) => (
          <li key={sale.timestamp} className="state-row row-enter flex items-center justify-between text-[11px] font-mono">
            <span className="text-white font-semibold">{sale.city}</span>
            <span className="text-white/40">{sale.paymentMethod.replace(/_/g, ' ')} · GST {sale.gstRate}</span>
            <span className="text-[#FF6B35] font-bold">₹{sale.amountINR.toLocaleString('en-IN')}</span>
          </li>
        ))}
        {sales.length === 0 && (
          <li className="text-center py-8 text-white/30 text-xs font-mono">
            {status === 'offline' ? 'Start the backend (port 4001) to stream live sales.' : 'Waiting for first transaction…'}
          </li>
        )}
      </ul>
    </div>
  );
});

const StateRow = memo(function StateRow({ st, rank }: { st: StateData; rank: number }) {
  const colors = GROWTH_COLORS[st.growthBand];
  return (
    <div className="state-row row-enter grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-2 items-center text-[11px]">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-[9px] font-mono text-white/30 w-4 shrink-0">{rank}</span>
        <div className="min-w-0">
          <p className="font-semibold text-white truncate text-xs">{st.name}</p>
          <p className="text-[9px] text-white/35 font-mono flex items-center gap-1">
            {st.topCity}
            {st.isUT && <span className="text-[8px] text-violet-400">[UT]</span>}
          </p>
        </div>
      </div>

      <div className="text-right">
        <p className="font-mono font-semibold text-[#FF6B35] text-xs">
          ₹{st.revenueCr >= 1000 ? (st.revenueCr / 1000).toFixed(1) + 'K' : st.revenueCr.toFixed(0)} Cr
        </p>
        <p className="text-[8px] text-white/30 font-mono truncate">{st.topProduct}</p>
      </div>

      <div className="text-right">
        <span className="font-mono text-xs" style={{ color: colors.text }}>+{st.growthYoY}%</span>
        <div className="flex items-center gap-0.5 justify-end mt-0.5 text-[8px] font-mono" style={{ color: colors.text }}>
          {BAND_ICONS[st.growthBand]}
        </div>
      </div>

      <div className="text-right font-mono text-[11px] text-white/60">{st.gstFilingRate}%</div>

      <div className="text-right">
        <span className="font-mono text-[11px] text-cyan-400">{st.upiSharePct}%</span>
      </div>
    </div>
  );
});

export function SankalpBriefMode({ onNavigateTo3D, language = 'EN' }: SankalpBriefModeProps) {
  const [searchQ, setSearchQ]       = useState('');
  const [filterBand, setFilterBand] = useState<GrowthBand | 'ALL'>('ALL');
  const [sortBy, setSortBy]         = useState<'revenue' | 'growth'>('revenue');
  const [showUT, setShowUT]         = useState(true);
  // Typing stays responsive; the filtered list catches up in a low-priority render
  const deferredQuery = useDeferredValue(searchQ.trim().toLowerCase());

  const displayedStates = useMemo(() => {
    const list = ALL_INDIA_STATES.filter((s) =>
      (!deferredQuery || SEARCH_INDEX.get(s.code)!.includes(deferredQuery))
      && (filterBand === 'ALL' || s.growthBand === filterBand)
      && (showUT || !s.isUT)
    );
    list.sort((a, b) => sortBy === 'revenue' ? b.revenueCr - a.revenueCr : b.growthYoY - a.growthYoY);
    return list;
  }, [deferredQuery, filterBand, sortBy, showUT]);

  return (
    <div className="min-h-[calc(100vh-60px)] bg-transparent text-white pb-12 max-w-[1700px] mx-auto px-4 sm:px-6 pt-6 space-y-6 relative z-10">

      {/* ── HERO ROW ─────────────────────────────────────────────────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">

        {/* AI Brief Card */}
        <div className="lg:col-span-8 glass-card p-5 sm:p-6 border-l-[3px] border-l-[#FF6B35] flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#FF6B35] to-[#8B5CF6] flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <div>
                <p className="text-[10px] text-label">{t('aiSummaryTitle', language)}</p>
                <p className="font-display font-semibold text-white text-sm leading-tight">AI Sahayak — FY 2024-25 Q4</p>
              </div>
            </div>
            <div className="badge-success">
              <span className="live-dot" />
              {t('verified', language)}
            </div>
          </div>

          <TypewriterText text={t('aiSummaryText', language)} />

          <div className="border-t border-white/10 pt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-mono-sm text-white/40">Audited • 36 States/UTs Online • WebSocket Live</span>
            <button onClick={onNavigateTo3D} className="btn-primary text-xs" aria-label={t('explore3D', language)}>
              <Move3d className="w-3.5 h-3.5" />
              {t('explore3D', language)}
            </button>
          </div>
        </div>

        {/* 3D Preview Card */}
        <div className="lg:col-span-4 glass-card p-5 h-[200px] lg:h-auto flex flex-col justify-between items-center text-center sankalp-3d-preview relative overflow-hidden">
          {/* Animated background glow */}
          <div className="absolute inset-0 bg-gradient-radial from-violet-900/30 via-transparent to-transparent pointer-events-none" />

          <p className="text-label relative z-10">3D SPATIAL COMMAND</p>

          <div className="relative z-10 flex flex-col items-center gap-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FF6B35]/30 to-[#8B5CF6]/30 border border-white/10 flex items-center justify-center">
              <Move3d className="w-7 h-7 text-white/80" />
            </div>
            <p className="text-xs text-white/60 max-w-[160px]">
              36 State Towers · Real Lat/Lng · 4 Orbit Rings · City Arcs
            </p>
          </div>

          <button onClick={onNavigateTo3D} className="btn-primary text-xs relative z-10">
            Launch 3D View →
          </button>
        </div>
      </section>

      {/* ── KPI TILES ──────────────────────────────────────────────────────────── */}
      <motion.section variants={kpiContainer} initial="hidden" animate="visible"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {[
          { label: t('totalRevenue', language),    value: <><CountUp end={12847} prefix="₹" /> Cr</>,   change: '+12.5%', badge: 'badge-success', icon: <ArrowUpRight className="w-3 h-3" />, sub: 'Target: ₹12,000 Cr' },
          { label: t('ebitdaMargin', language),    value: <><CountUp end={3421} prefix="₹" /> Cr</>,    change: '+18.3%', badge: 'badge-success', icon: <ArrowUpRight className="w-3 h-3" />, sub: 'Margin: 26.6%' },
          { label: t('activeCustomers', language), value: <><CountUp end={12.8} decimals={1} /> L</>,            change: '+22.1%', badge: 'badge-success', icon: <ArrowUpRight className="w-3 h-3" />, sub: '28 Online Now' },
          { label: t('digitalPayments', language), value: <><CountUp end={68} />%</>,                   change: '+42%',   badge: 'badge-success', icon: <CheckCircle2 className="w-3 h-3" />, sub: 'UPI: ₹842 Cr/day' },
          { label: 'HIGH GROWTH STATES',           value: <CountUp end={TOTALS.highGrowth} />,          change: `${ALL_INDIA_STATES.length} total`, badge: 'badge-info',    icon: <TrendingUp className="w-3 h-3" />,   sub: `${TOTALS.states} States, ${TOTALS.uts} UTs` },
          { label: 'AVG GST COMPLIANCE',           value: <><CountUp end={TOTALS.avgGst} decimals={1} />%</>, change: 'Live', badge: 'badge-success', icon: <CheckCircle2 className="w-3 h-3" />, sub: `${TOTALS.totalRetailers.toLocaleString('en-IN')} Retailers` },
        ].map((kpi, i) => (
          <motion.div key={i} variants={kpiItem}
            className="glass-card p-4 flex flex-col gap-2 group cursor-default">
            <div className="flex items-center justify-between">
              <span className="text-label">{kpi.label}</span>
              <span className={kpi.badge + ' flex items-center gap-1'}>
                {kpi.icon} {kpi.change}
              </span>
            </div>
            <div className="text-kpi-value text-white">{kpi.value}</div>
            <p className="text-mono-sm text-white/40">{kpi.sub}</p>
            <div className="progress-track mt-1">
              <div className="progress-fill" style={{ width: `${65 + i * 5}%` }} />
            </div>
          </motion.div>
        ))}
      </motion.section>

      {/* ── REVENUE CHART + STATE TABLE ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        <div className="lg:col-span-2 flex flex-col gap-5">
        {/* Revenue Chart */}
        <div className="glass-card p-5 flex flex-col gap-4">
          <div>
            <h3 className="font-display font-bold text-white text-base">FY 2024-25 Monthly Revenue</h3>
            <p className="text-mono-sm text-white/40 mt-0.5">Indian Fiscal Year — April → March</p>
          </div>
          <div className="flex items-end gap-1.5 h-40 border-b border-white/5 pt-3">
            {MONTHLY_REVENUE.map((bar) => (
              <div key={bar.m} className="flex-1 flex flex-col items-center gap-0.5 h-full justify-end group">
                {bar.label && (
                  <span className="text-[8px] font-mono text-amber-400 font-bold leading-none">{bar.label}</span>
                )}
                <div
                  style={{ height: `${bar.r}%` }}
                  className={`w-full rounded-t-sm transition-all duration-300 ${
                    bar.label
                      ? 'bg-gradient-to-t from-amber-600 to-amber-300 shadow-lg shadow-amber-500/30'
                      : 'bg-[#FF6B35]/40 group-hover:bg-[#FF6B35]/70'
                  }`}
                />
                <span className="text-[9px] text-white/30 font-mono">{bar.m}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-4 text-[10px] font-mono text-white/40">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-amber-400 inline-block" /> Festival Peaks</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-[#FF6B35]/70 inline-block" /> Monthly Revenue</span>
          </div>
        </div>

        <LiveSalesFeed language={language} />
        </div>

        {/* All States Leaderboard */}
        <div className="lg:col-span-3 glass-card p-5 flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-white text-base">{t('stateLeaderboard', language)}</h3>
              <p className="text-mono-sm text-white/40">All {TOTALS.states} States + {TOTALS.uts} UTs · {displayedStates.length} shown</p>
            </div>
            {/* Controls */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setSortBy(sortBy === 'revenue' ? 'growth' : 'revenue')}
                className="btn-ghost text-[10px] font-mono"
              >
                Sort: {sortBy === 'revenue' ? '₹ Revenue' : '% Growth'}
              </button>
              <button
                onClick={() => setShowUT(!showUT)}
                className={`btn-ghost text-[10px] font-mono ${showUT ? 'text-violet-400' : 'text-white/40'}`}
              >
                {showUT ? 'All (incl. UTs)' : 'States Only'}
              </button>
            </div>
          </div>

          {/* Search + Band Filter */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-white/30" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search state or city…"
                aria-label="Search state or city"
                className="w-full bg-black/30 border border-white/10 rounded-lg pl-7 pr-3 py-1.5 text-[12px] text-white placeholder-white/25 focus:outline-none focus:border-[#FF6B35]/40"
              />
            </div>
            <select
              aria-label="Filter by growth band"
              value={filterBand}
              onChange={(e) => setFilterBand(e.target.value as GrowthBand | 'ALL')}
              className="bg-black/30 border border-white/10 rounded-lg px-2 py-1.5 text-[11px] text-white/70 focus:outline-none focus:border-[#FF6B35]/40 font-mono cursor-pointer"
            >
              <option value="ALL">All Bands</option>
              <option value="HIGH_GROWTH">High Growth</option>
              <option value="OPTIMAL">Optimal</option>
              <option value="MONITOR">Monitor</option>
              <option value="RECOVERY">Recovery</option>
            </select>
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-2 text-label px-2 py-1 border-b border-white/5">
            <span>STATE / UT</span>
            <span className="text-right">REVENUE</span>
            <span className="text-right">GROWTH</span>
            <span className="text-right">GST%</span>
            <span className="text-right">UPI%</span>
          </div>

          {/* State Rows */}
          <div className="flex flex-col gap-1 overflow-y-auto max-h-[42vh] pr-1">
            {displayedStates.map((st, i) => (
              <StateRow key={st.code} st={st} rank={i + 1} />
            ))}
            {displayedStates.length === 0 && (
              <div className="text-center py-8 text-white/30 text-sm font-mono">No states match your filter.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
