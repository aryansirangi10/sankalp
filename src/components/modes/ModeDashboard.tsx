'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, AlertOctagon, Info } from 'lucide-react';
import { ChartCard, TableData } from '../charts/ChartCard';
import { AreaChart, BarChart, DonutChart, Gauge, BarList, Sparkline, SERIES, LineSeries, BarDatum, Slice, BarListItem } from '../charts/Charts';
import { CountUp } from '../ui/CountUp';
import { useAppActions } from '../../lib/appActions';
import { formatCrCompact } from '../../lib/indianFormatters';

// ─── Config types ────────────────────────────────────────────────────────────

export type Fmt = 'cr' | 'pct' | 'num' | 'lakh' | 'x' | 'days' | 'inr';

export const FORMATTERS: Record<Fmt, (v: number) => string> = {
  cr: formatCrCompact,
  pct: (v) => `${v.toLocaleString('en-IN', { maximumFractionDigits: 1 })}%`,
  num: (v) => v.toLocaleString('en-IN', { maximumFractionDigits: 1 }),
  lakh: (v) => `${v.toLocaleString('en-IN', { maximumFractionDigits: 1 })} L`,
  x: (v) => `${v.toFixed(1)}x`,
  days: (v) => `${v.toFixed(0)}d`,
  inr: (v) => `₹${v.toLocaleString('en-IN')}`,
};

export interface StatSpec {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  delta?: string;
  /** Whether the delta is good news (green) or needs attention (amber). */
  good?: boolean;
  spark?: number[];
}

export type StatusLevel = 'good' | 'warning' | 'critical' | 'info';

export type PanelSpec = { title: string; subtitle?: string; wide?: boolean } & (
  | { kind: 'area'; labels: string[]; series: LineSeries[]; format?: Fmt; markers?: Record<number, string> }
  | { kind: 'bar'; data: BarDatum[]; format?: Fmt; legend?: [string, string]; color?: string }
  | { kind: 'donut'; data: Slice[]; format?: Fmt; centerLabel?: string }
  | { kind: 'barlist'; items: BarListItem[]; format?: Fmt; color?: string; /** item ids are state codes */ states?: boolean }
  | { kind: 'gauges'; gauges: { value: number; label: string; suffix?: string; max?: number; color?: string }[] }
  | { kind: 'status'; rows: { title: string; detail: string; level: StatusLevel; meta?: string }[] }
  | { kind: 'custom'; node: React.ReactNode }
);

export interface ModeConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  stats: StatSpec[];
  panels: PanelSpec[];
}

// ─── Rendering ───────────────────────────────────────────────────────────────

const STATUS: Record<StatusLevel, { cls: string; icon: React.ReactNode; label: string }> = {
  good: { cls: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/[0.06]', icon: <CheckCircle2 className="w-4 h-4" />, label: 'On track' },
  info: { cls: 'text-sky-300 border-sky-500/30 bg-sky-500/[0.06]', icon: <Info className="w-4 h-4" />, label: 'Info' },
  warning: { cls: 'text-amber-300 border-amber-500/30 bg-amber-500/[0.06]', icon: <AlertTriangle className="w-4 h-4" />, label: 'Attention' },
  critical: { cls: 'text-red-300 border-red-500/30 bg-red-500/[0.06]', icon: <AlertOctagon className="w-4 h-4" />, label: 'Critical' },
};

function tableFor(p: PanelSpec): TableData | undefined {
  const f = 'format' in p && p.format ? FORMATTERS[p.format] : FORMATTERS.num;
  switch (p.kind) {
    case 'area':
      return { columns: ['Period', ...p.series.map((s) => s.name)], rows: p.labels.map((l, i) => [l, ...p.series.map((s) => f(s.values[i]))]) };
    case 'bar':
      return { columns: ['Category', 'Value'], rows: p.data.map((d) => [d.label, f(d.value)]) };
    case 'donut':
      return { columns: ['Segment', 'Value'], rows: p.data.map((d) => [d.name, f(d.value)]) };
    case 'barlist':
      return { columns: ['Item', 'Value'], rows: p.items.map((d) => [d.label, f(d.value)]) };
    default:
      return undefined;
  }
}

function Panel({ p }: { p: PanelSpec }) {
  const { openState } = useAppActions();
  const fmt = 'format' in p && p.format ? FORMATTERS[p.format] : undefined;
  let body: React.ReactNode;
  switch (p.kind) {
    case 'area':
      body = <AreaChart labels={p.labels} series={p.series} format={fmt} markers={p.markers} />;
      break;
    case 'bar':
      body = <BarChart data={p.data} format={fmt} legend={p.legend} color={p.color} />;
      break;
    case 'donut':
      body = <DonutChart data={p.data} format={fmt} centerLabel={p.centerLabel} showShare={p.format !== 'pct'} />;
      break;
    case 'barlist':
      body = <BarList items={p.items} format={fmt} color={p.color} onSelect={p.states ? (it) => it.id && openState(it.id) : undefined} />;
      break;
    case 'gauges':
      body = (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-2">
          {p.gauges.map((g, i) => <Gauge key={g.label} {...g} color={g.color ?? SERIES[(i + 2) % SERIES.length]} />)}
        </div>
      );
      break;
    case 'status':
      body = (
        <ul className="space-y-2">
          {p.rows.map((r) => (
            <li key={r.title} className={`flex gap-3 p-3 rounded-xl border ${STATUS[r.level].cls}`}>
              <span className="mt-0.5 shrink-0">{STATUS[r.level].icon}</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[13px] text-white flex flex-wrap items-center gap-x-2">
                  {r.title}
                  <span className="text-[10px] font-mono uppercase tracking-wider opacity-80">{STATUS[r.level].label}</span>
                </p>
                <p className="text-[12px] text-white/60 mt-0.5">{r.detail}</p>
              </div>
              {r.meta && <span className="text-[11px] font-mono text-white/50 shrink-0">{r.meta}</span>}
            </li>
          ))}
        </ul>
      );
      break;
    case 'custom':
      body = p.node;
      break;
  }
  return (
    <ChartCard title={p.title} subtitle={p.subtitle} table={tableFor(p)} className={p.wide ? 'lg:col-span-2' : ''}>
      {body}
    </ChartCard>
  );
}

export function StatTile({ s, index }: { s: StatSpec; index: number }) {
  const color = SERIES[index % SERIES.length];
  return (
    <div className="glass-card p-4 flex flex-col gap-2 min-w-0">
      <div className="flex items-start justify-between gap-2">
        <span className="text-label leading-snug">{s.label}</span>
        {s.delta && <span className={s.good === false ? 'badge-warning' : 'badge-success'}>{s.delta}</span>}
      </div>
      <div className="text-kpi-value text-white">
        <CountUp end={s.value} prefix={s.prefix} suffix={s.suffix} decimals={s.decimals ?? (Number.isInteger(s.value) ? 0 : 1)} />
      </div>
      {s.spark && <Sparkline values={s.spark} color={color} />}
    </div>
  );
}

const container = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } } };

export function ModeDashboard({ config }: { config: ModeConfig }) {
  return (
    <motion.div
      className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 space-y-6"
      variants={container}
      initial="hidden"
      animate="visible"
    >
      <motion.header variants={item} className="flex items-start justify-between gap-4">
        <div>
          <p className="text-label text-[#FF8C5A]">{config.eyebrow}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1.5">{config.title}</h1>
          <p className="text-[13px] text-white/50 mt-1 max-w-2xl">{config.subtitle}</p>
        </div>
        <div className="hidden sm:flex w-12 h-12 rounded-2xl items-center justify-center bg-gradient-to-br from-[#FF6B35]/25 to-violet-500/20 border border-white/10 text-white/90 shrink-0">
          {config.icon}
        </div>
      </motion.header>

      <motion.section variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {config.stats.map((s, i) => <StatTile key={s.label} s={s} index={i} />)}
      </motion.section>

      <motion.section variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {config.panels.map((p, i) => {
          // A lone half-width panel at the end of an odd row would leave a gap; let it span the row
          const halfBefore = config.panels.slice(0, i + 1).filter((x) => !x.wide).length;
          const isLastHalf = !p.wide && i === config.panels.length - 1 && halfBefore % 2 === 1;
          return <Panel key={p.title} p={isLastHalf ? { ...p, wide: true } : p} />;
        })}
      </motion.section>
    </motion.div>
  );
}
