'use client';

import React, { useState, useMemo, useEffect, useDeferredValue, memo } from 'react';
import { motion } from 'framer-motion';
import { CountUp } from './ui/CountUp';
import { IndianLanguage } from '../types/sankalp31';
import { t } from '../lib/translations';
import { ALL_INDIA_STATES, GROWTH_COLORS, GrowthBand, StateData } from '../lib/indianStates';
import { INDIAN_FY_MONTHS } from '../lib/indianFormatters';
import { formatCrCompact, formatINRCompact } from '../lib/indianFormatters';
import { stateMonthlyRevenue, sparkSeries } from '../lib/series';
import { useLiveSales } from '../hooks/useLiveSales';
import { useAppActions } from '../lib/appActions';
import { AreaChart, Sparkline, SERIES } from './charts/Charts';
import { ChartCard } from './charts/ChartCard';
import { Sparkles, ArrowUpRight, Move3d, Search, TrendingUp, TrendingDown, Minus, Radio, ChevronRight } from 'lucide-react';

interface SankalpBriefModeProps {
  onNavigateTo3D: () => void;
  language?: IndianLanguage;
}

const BAND_ICONS: Record<GrowthBand, React.ReactNode> = {
  HIGH_GROWTH: <TrendingUp  className="w-3 h-3" />,
  OPTIMAL:     <ArrowUpRight className="w-3 h-3" />,
  MONITOR:     <Minus        className="w-3 h-3" />,
  RECOVERY:    <TrendingDown className="w-3 h-3" />,
};

const BAND_LABELS: Record<GrowthBand, string> = {
  HIGH_GROWTH: 'High growth',
  OPTIMAL: 'Optimal',
  MONITOR: 'Monitor',
  RECOVERY: 'Recovery',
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

// National monthly revenue = sum of the per-state series; last year back-computed from 12.5% YoY growth
const MONTHLY = INDIAN_FY_MONTHS.map((_, i) => Math.round(ALL_INDIA_STATES.reduce((sum, s) => sum + stateMonthlyRevenue(s)[i].value, 0)));
const MONTHLY_PREV = MONTHLY.map((v, i) => Math.round(v / (1.125 + ((i * 7) % 5) * 0.004)));

const kpiContainer = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };
const kpiItem      = { hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } } };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Suprabhat' : h < 17 ? 'Namaskar' : 'Shubh sandhya';
}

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
    <p className="text-[16px] sm:text-[17px] leading-relaxed text-white/90 font-medium min-h-[52px]" aria-label={text}>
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
  const total = sales.reduce((s, x) => s + x.amountINR, 0);

  return (
    <div className="glass-card no-lift p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-white text-[15px] flex items-center gap-2">
          <Radio className="w-4 h-4 text-[#FF6B35]" /> {t('liveSales', language)}
        </h3>
        {status === 'live' ? (
          <span className="badge-success"><span className="live-dot" /> LIVE</span>
        ) : (
          <span className="badge-warning">{t(status === 'connecting' ? 'liveConnecting' : 'liveOffline', language)}</span>
        )}
      </div>
      {sales.length > 0 && (
        <p className="text-[11.5px] text-white/45">
          Last {sales.length} orders · <span className="text-white/80 font-mono">{formatINRCompact(total)}</span>
        </p>
      )}
      <ul className="flex flex-col gap-1.5 min-h-[200px]" aria-live="polite">
        {sales.map((sale) => (
          <li key={sale.timestamp} className="state-row row-flash grid grid-cols-[1fr_auto] gap-x-3 text-[12px]">
            <span className="text-white font-semibold">{sale.city}</span>
            <span className="text-[#FF8C5A] font-bold font-mono text-right">₹{sale.amountINR.toLocaleString('en-IN')}</span>
            <span className="text-white/40 text-[10.5px]">{sale.paymentMethod.replace(/_/g, ' ')} · GST {sale.gstRate}</span>
            <span className="text-white/35 text-[10.5px] font-mono text-right">{new Date(sale.timestamp).toLocaleTimeString('en-IN')}</span>
          </li>
        ))}
        {sales.length === 0 && (
          <li className="text-center py-10 text-white/30 text-xs font-mono">
            {status === 'offline' ? 'Start the backend (port 4001) to stream live sales.' : 'Waiting for first transaction…'}
          </li>
        )}
      </ul>
    </div>
  );
});

const StateRow = memo(function StateRow({ st, rank, onOpen }: { st: StateData; rank: number; onOpen: (code: string) => void }) {
  const colors = GROWTH_COLORS[st.growthBand];
  return (
    <button
      onClick={() => onOpen(st.code)}
      className="state-row row-enter group w-full text-left grid grid-cols-[2fr_1fr_1fr_1fr_1fr_16px] gap-2 items-center text-[11px] cursor-pointer"
      aria-label={`${st.name}: open details`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-[10px] font-mono text-white/30 w-5 shrink-0">{rank}</span>
        <div className="min-w-0">
          <p className="font-semibold text-white truncate text-[12.5px]">{st.name}</p>
          <p className="text-[10px] text-white/35 flex items-center gap-1">
            {st.topCity}
            {st.isUT && <span className="text-[9px] text-violet-300">UT</span>}
          </p>
        </div>
      </div>

      <div className="text-right">
        <p className="font-mono font-semibold text-[#FF8C5A] text-[12px]">{formatCrCompact(st.revenueCr)}</p>
        <p className="text-[9px] text-white/30 truncate">{st.topProduct}</p>
      </div>

      <div className="text-right">
        <span className="font-mono text-[12px] text-white/85">+{st.growthYoY}%</span>
        <div className="flex items-center gap-1 justify-end mt-0.5 text-[9px]" style={{ color: colors.text }}>
          {BAND_ICONS[st.growthBand]} <span className="hidden xl:inline">{BAND_LABELS[st.growthBand]}</span>
        </div>
      </div>

      <div className="text-right font-mono text-[11.5px] text-white/60">{st.gstFilingRate}%</div>
      <div className="text-right font-mono text-[11.5px] text-white/60">{st.upiSharePct}%</div>
      <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-[#FF8C5A] group-hover:translate-x-0.5 transition-all" />
    </button>
  );
});

export function SankalpBriefMode({ onNavigateTo3D, language = 'EN' }: SankalpBriefModeProps) {
  const { openState } = useAppActions();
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

  const kpis = [
    { label: t('totalRevenue', language),    end: 12847, prefix: '₹', suffix: ' Cr', change: '+12.5%', sub: 'Target ₹12,000 Cr', spark: MONTHLY },
    { label: t('ebitdaMargin', language),    end: 3421, prefix: '₹', suffix: ' Cr', change: '+18.3%', sub: 'Margin 26.6%', spark: sparkSeries('ebitda', 3421) },
    { label: t('activeCustomers', language), end: 12.8, suffix: ' L', decimals: 1, change: '+22.1%', sub: '12,84,739 customers', spark: sparkSeries('cust', 12.8) },
    { label: t('digitalPayments', language), end: 68, suffix: '%', change: '+9 pts', sub: 'UPI ₹842 Cr/day', spark: sparkSeries('dig', 68, 12, 0.04) },
    { label: 'High-growth states',           end: TOTALS.highGrowth, change: `of ${ALL_INDIA_STATES.length}`, sub: `${TOTALS.states} states · ${TOTALS.uts} UTs` },
    { label: 'Avg GST compliance',           end: TOTALS.avgGst, suffix: '%', decimals: 1, change: 'Live', sub: `${TOTALS.totalRetailers.toLocaleString('en-IN')} retailers` },
  ];

  return (
    <div className="min-h-[calc(100vh-108px)] text-white pb-12 max-w-[1700px] mx-auto px-4 sm:px-6 pt-6 space-y-6">

      {/* ── GREETING ─────────────────────────────────────────────────────────── */}
      <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-label text-[#FF8C5A]">Executive brief · FY 2024-25 Q4</p>
          <h1 className="font-display text-3xl sm:text-[2.6rem] font-extrabold tracking-tight mt-1.5">
            {greeting()}, <span className="text-gradient">here&apos;s Bharat today.</span>
          </h1>
        </div>
        <p className="text-[12px] text-white/45 font-mono">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </motion.header>

      {/* ── HERO ROW ─────────────────────────────────────────────────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 glass-card no-lift border-animated p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF6B35] to-[#8B5CF6] flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(255,107,53,0.4)]">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-label">{t('aiSummaryTitle', language)}</p>
                <p className="font-display font-semibold text-white text-sm leading-tight">AI Sahayak — quarter summary</p>
              </div>
            </div>
            <div className="badge-success">
              <span className="live-dot" />
              {t('verified', language)}
            </div>
          </div>

          <TypewriterText text={t('aiSummaryText', language)} />

          <div className="border-t border-white/10 pt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-mono-sm text-white/40">Audited · {ALL_INDIA_STATES.length} States/UTs online · Live telemetry</span>
            <button onClick={onNavigateTo3D} className="btn-primary text-xs" aria-label={t('explore3D', language)}>
              <Move3d className="w-3.5 h-3.5" />
              {t('explore3D', language)}
            </button>
          </div>
        </div>

        {/* 3D Preview Card */}
        <button
          onClick={onNavigateTo3D}
          className="lg:col-span-4 glass-card p-5 min-h-[200px] flex flex-col justify-between text-left sankalp-3d-preview relative overflow-hidden group"
        >
          <svg viewBox="0 0 200 200" className="absolute -right-6 -bottom-8 w-56 h-56 opacity-40 group-hover:opacity-70 transition-opacity duration-500 animate-[spin_60s_linear_infinite]" aria-hidden="true">
            {Array.from({ length: 24 }, (_, i) => {
              const a = (i * Math.PI) / 12;
              return <line key={i} x1={100 + Math.cos(a) * 18} y1={100 + Math.sin(a) * 18} x2={100 + Math.cos(a) * 90} y2={100 + Math.sin(a) * 90} stroke="#FF8C5A" strokeWidth="1" />;
            })}
            <circle cx="100" cy="100" r="90" fill="none" stroke="#FF8C5A" strokeWidth="1.5" />
            <circle cx="100" cy="100" r="18" fill="none" stroke="#FF8C5A" strokeWidth="1.5" />
          </svg>
          <p className="text-label relative">3D spatial command</p>
          <div className="relative">
            <p className="font-display text-2xl font-bold text-white leading-tight">India in 3D</p>
            <p className="text-[12px] text-white/55 mt-1 max-w-[220px]">Real state boundaries, revenue towers, live sales beams and trade arcs.</p>
          </div>
          <span className="relative inline-flex items-center gap-1 text-[13px] font-bold text-[#FF8C5A]">
            Launch 3D view <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </span>
        </button>
      </section>

      {/* ── KPI TILES ──────────────────────────────────────────────────────────── */}
      <motion.section variants={kpiContainer} initial="hidden" animate="visible"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {kpis.map((kpi, i) => (
          <motion.div key={kpi.label} variants={kpiItem} className="glass-card p-4 flex flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <span className="text-label leading-snug">{kpi.label}</span>
              <span className="badge-success shrink-0">{kpi.change}</span>
            </div>
            <div className="text-kpi-value text-white">
              <CountUp end={kpi.end} prefix={kpi.prefix} suffix={kpi.suffix} decimals={kpi.decimals} />
            </div>
            {kpi.spark ? <Sparkline values={kpi.spark} color={SERIES[i % SERIES.length]} height={28} /> : <div className="h-[28px]" />}
            <p className="text-[11px] text-white/40">{kpi.sub}</p>
          </motion.div>
        ))}
      </motion.section>

      {/* ── REVENUE CHART + STATE TABLE ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-2 flex flex-col gap-5">
          <ChartCard
            title="Monthly revenue — FY25 vs FY24"
            subtitle="₹ Crore · Indian fiscal year, April → March"
            table={{ columns: ['Month', 'FY25', 'FY24'], rows: INDIAN_FY_MONTHS.map((m, i) => [m, MONTHLY[i], MONTHLY_PREV[i]]) }}
          >
            <AreaChart
              labels={INDIAN_FY_MONTHS}
              series={[
                { name: 'FY25', values: MONTHLY, area: true },
                { name: 'FY24', values: MONTHLY_PREV, dashed: true, color: 'rgba(255,255,255,0.45)' },
              ]}
              markers={{ 6: 'Diwali', 11: 'Holi' }}
              format={formatCrCompact}
              height={230}
            />
          </ChartCard>

          <LiveSalesFeed language={language} />
        </div>

        {/* All States Leaderboard */}
        <div className="lg:col-span-3 glass-card no-lift p-5 flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-white text-[15px]">{t('stateLeaderboard', language)}</h3>
              <p className="text-[11.5px] text-white/45">All {TOTALS.states} states + {TOTALS.uts} UTs · {displayedStates.length} shown · click a row for details</p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-black/30 border border-white/10">
              {(['revenue', 'growth'] as const).map((k) => (
                <button
                  key={k}
                  onClick={() => setSortBy(k)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors duration-300 ${sortBy === k ? 'text-white bg-white/10' : 'text-white/50 hover:text-white'}`}
                  aria-pressed={sortBy === k}
                >
                  {k === 'revenue' ? '₹ Revenue' : '% Growth'}
                </button>
              ))}
              <button
                onClick={() => setShowUT(!showUT)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${showUT ? 'text-violet-300' : 'text-white/50'}`}
                aria-pressed={!showUT}
              >
                {showUT ? 'Incl. UTs' : 'States only'}
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search state or city…"
                aria-label="Search state or city"
                className="w-full bg-black/30 border border-white/10 rounded-lg pl-8 pr-3 py-2 text-[12.5px] text-white placeholder-white/25 focus:outline-none focus:border-[#FF6B35]/50"
              />
            </div>
            <select
              aria-label="Filter by growth band"
              value={filterBand}
              onChange={(e) => setFilterBand(e.target.value as GrowthBand | 'ALL')}
              className="bg-black/30 border border-white/10 rounded-lg px-2 py-2 text-[12px] text-white/80 focus:outline-none focus:border-[#FF6B35]/50 cursor-pointer"
            >
              <option value="ALL">All bands</option>
              <option value="HIGH_GROWTH">High growth</option>
              <option value="OPTIMAL">Optimal</option>
              <option value="MONITOR">Monitor</option>
              <option value="RECOVERY">Recovery</option>
            </select>
          </div>

          <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_16px] gap-2 text-label px-3 py-1 border-b border-white/5">
            <span>State / UT</span>
            <span className="text-right">Revenue</span>
            <span className="text-right">Growth</span>
            <span className="text-right">GST</span>
            <span className="text-right">UPI</span>
            <span />
          </div>

          <div className="flex flex-col gap-1 overflow-y-auto max-h-[58vh] pr-1">
            {displayedStates.map((st, i) => (
              <StateRow key={st.code} st={st} rank={i + 1} onOpen={openState} />
            ))}
            {displayedStates.length === 0 && (
              <div className="text-center py-8 text-white/30 text-sm">No states match your filter.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
