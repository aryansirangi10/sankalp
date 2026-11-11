'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Legend } from './ChartCard';

// ─── Shared helpers ──────────────────────────────────────────────────────────

export const SERIES = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)', 'var(--series-4)', 'var(--series-5)', 'var(--series-6)'];

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** "Nice" axis ticks from 0 to just above max. */
function niceTicks(max: number, count = 4) {
  if (max <= 0) return [0, 1];
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const ticks = [];
  for (let v = 0; v <= max + step * 0.001; v += step) ticks.push(v);
  if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step);
  return ticks;
}

const defaultFormat = (v: number) => v.toLocaleString('en-IN', { maximumFractionDigits: 1 });

/** Left padding that fits the widest y-axis label (10px mono ≈ 6.2px per character). */
const axisPad = (labels: string[]) => Math.max(...labels.map((l) => l.length)) * 6.2 + 14;

/** Nudge direct labels apart so close line-ends don't overprint (min 13px gap). */
function spreadLabels(ys: number[], gap = 13) {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  for (let k = 1; k < order.length; k++) {
    if (order[k].y - order[k - 1].y < gap) order[k].y = order[k - 1].y + gap;
  }
  const out = [...ys];
  order.forEach((o) => (out[o.i] = o.y));
  return out;
}

function Tooltip({ x, y, width, children }: { x: number; y: number; width: number; children: React.ReactNode }) {
  // Keep the tooltip inside the chart horizontally
  const flip = x > width - 150;
  return (
    <div className="chart-tooltip" style={{ left: 0, top: 0, transform: `translate(${flip ? x - 12 : x + 12}px, ${y}px) translateX(${flip ? '-100%' : '0'})` }}>
      {children}
    </div>
  );
}

// ─── Area / line chart (change over time) ────────────────────────────────────

export interface LineSeries {
  name: string;
  values: number[];
  color?: string;
  dashed?: boolean;
  /** Fill under the line (use for the primary series only). */
  area?: boolean;
}

interface AreaChartProps {
  labels: string[];
  series: LineSeries[];
  height?: number;
  format?: (v: number) => string;
  /** Optional vertical markers, e.g. festivals: index → label */
  markers?: Record<number, string>;
}

export function AreaChart({ labels, series, height = 220, format = defaultFormat, markers }: AreaChartProps) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const gradId = useId().replace(/:/g, '');
  const multi = series.length > 1;

  const max = Math.max(...series.flatMap((s) => s.values));
  const ticks = niceTicks(max);
  const pad = { top: 16, right: multi ? 64 : 14, bottom: 24, left: axisPad(ticks.map(format)) };
  const w = Math.max(0, width - pad.left - pad.right);
  const h = height - pad.top - pad.bottom;
  const top = ticks[ticks.length - 1];
  const x = (i: number) => pad.left + (labels.length === 1 ? w / 2 : (i / (labels.length - 1)) * w);
  const y = (v: number) => pad.top + h - (v / top) * h;

  const colored = series.map((s, i) => ({ ...s, color: s.color ?? SERIES[i] }));
  const paths = colored.map((s) => {
    const line = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
    const area = `${line}L${x(s.values.length - 1).toFixed(1)},${y(0)}L${x(0).toFixed(1)},${y(0)}Z`;
    return { line, area };
  });

  const onMove = (e: React.PointerEvent) => {
    const rect = (e.currentTarget as SVGElement).getBoundingClientRect();
    const px = e.clientX - rect.left - pad.left;
    const i = Math.round((px / w) * (labels.length - 1));
    setHover(Math.max(0, Math.min(labels.length - 1, i)));
  };

  return (
    <div className="flex flex-col gap-3">
      {multi && <Legend items={colored.map((s) => ({ name: s.name, color: s.color, dashed: s.dashed }))} />}
      <div ref={ref} className="relative w-full" style={{ height }}>
        {width > 0 && (
          <svg width={width} height={height} role="img" aria-label={`${series.map((s) => s.name).join(', ')} over ${labels[0]}–${labels[labels.length - 1]}`}>
            <defs>
              <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={colored[0].color} stopOpacity="0.35" />
                <stop offset="100%" stopColor={colored[0].color} stopOpacity="0" />
              </linearGradient>
            </defs>

            {ticks.map((t) => (
              <g key={t}>
                <line x1={pad.left} x2={pad.left + w} y1={y(t)} y2={y(t)} stroke="var(--chart-grid)" />
                <text x={pad.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-white/40 text-[10px] font-mono">{format(t)}</text>
              </g>
            ))}

            {markers && Object.entries(markers).map(([i, label]) => (
              <g key={i}>
                <line x1={x(+i)} x2={x(+i)} y1={pad.top} y2={pad.top + h} stroke="rgba(245,158,11,0.35)" strokeDasharray="2 3" />
                <text x={x(+i)} y={pad.top - 4} textAnchor="middle" className="fill-amber-300/80 text-[9.5px] font-semibold">{label}</text>
              </g>
            ))}

            {colored.map((s, si) => s.area && (
              <path key={`a${si}`} d={paths[si].area} fill={`url(#${gradId})`} className="fade-in" />
            ))}
            {colored.map((s, si) => (
              <path
                key={`l${si}`}
                d={paths[si].line}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeDasharray={s.dashed ? '4 4' : undefined}
                pathLength={s.dashed ? undefined : 1}
                className={s.dashed ? 'fade-in' : 'draw-on'}
              />
            ))}

            {/* Direct labels at line ends (≤4 series), spread apart when they collide */}
            {multi && colored.length <= 4 && (() => {
              const ys = spreadLabels(colored.map((s) => y(s.values[s.values.length - 1])));
              return colored.map((s, si) => (
                <text key={`d${si}`} x={x(s.values.length - 1) + 8} y={ys[si]} dy="0.32em" className="fill-white/70 text-[10.5px] font-semibold">
                  {s.name}
                </text>
              ));
            })()}

            {labels.map((l, i) => (labels.length <= 12 || i % Math.ceil(labels.length / 12) === 0) && (
              <text key={l + i} x={x(i)} y={height - 6} textAnchor="middle" className="fill-white/40 text-[10px] font-mono">{l}</text>
            ))}

            {hover !== null && (
              <g pointerEvents="none">
                <line x1={x(hover)} x2={x(hover)} y1={pad.top} y2={pad.top + h} stroke="rgba(255,255,255,0.25)" />
                {colored.map((s, si) => (
                  <circle key={si} cx={x(hover)} cy={y(s.values[hover])} r={4.5} fill={s.color} stroke="var(--chart-surface)" strokeWidth={2} />
                ))}
              </g>
            )}

            <rect
              x={pad.left}
              y={pad.top}
              width={w}
              height={h}
              fill="transparent"
              onPointerMove={onMove}
              onPointerLeave={() => setHover(null)}
            />
          </svg>
        )}

        {hover !== null && (
          <Tooltip x={x(hover)} y={pad.top} width={width}>
            <p className="text-white/50 font-mono text-[10px] mb-1">{labels[hover]}</p>
            {colored.map((s) => (
              <p key={s.name} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-white/70">
                  <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                  {s.name}
                </span>
                <span className="font-mono font-semibold">{format(s.values[hover])}</span>
              </p>
            ))}
          </Tooltip>
        )}
      </div>
    </div>
  );
}

// ─── Vertical bar chart (magnitude per category) ─────────────────────────────

export interface BarDatum {
  label: string;
  value: number;
  /** Second category (e.g. festival month) drawn in an accent colour */
  highlight?: boolean;
}

interface BarChartProps {
  data: BarDatum[];
  height?: number;
  format?: (v: number) => string;
  color?: string;
  highlightColor?: string;
  /** Legend names when highlights are used: [base, highlight] */
  legend?: [string, string];
}

export function BarChart({ data, height = 220, format = defaultFormat, color = SERIES[0], highlightColor = SERIES[5], legend }: BarChartProps) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const ticks = niceTicks(Math.max(...data.map((d) => d.value)));
  const pad = { top: 14, right: 8, bottom: 24, left: axisPad(ticks.map(format)) };
  const w = Math.max(0, width - pad.left - pad.right);
  const h = height - pad.top - pad.bottom;
  const top = ticks[ticks.length - 1];
  const band = w / data.length;
  const barW = Math.max(4, Math.min(42, band - 2 - band * 0.25));
  const y = (v: number) => pad.top + h - (v / top) * h;

  return (
    <div className="flex flex-col gap-3">
      {legend && <Legend items={[{ name: legend[0], color }, { name: legend[1], color: highlightColor }]} />}
      <div ref={ref} className="relative w-full" style={{ height }}>
        {width > 0 && (
          <svg width={width} height={height} role="img" aria-label="Bar chart">
            {ticks.map((t) => (
              <g key={t}>
                <line x1={pad.left} x2={pad.left + w} y1={y(t)} y2={y(t)} stroke="var(--chart-grid)" />
                <text x={pad.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-white/40 text-[10px] font-mono">{format(t)}</text>
              </g>
            ))}
            {data.map((d, i) => {
              const bx = pad.left + band * i + (band - barW) / 2;
              const by = y(d.value);
              const bh = pad.top + h - by;
              const r = Math.min(4, barW / 2, bh);
              // Rounded top corners only; square at the baseline
              const path = `M${bx},${by + bh}V${by + r}Q${bx},${by} ${bx + r},${by}H${bx + barW - r}Q${bx + barW},${by} ${bx + barW},${by + r}V${by + bh}Z`;
              return (
                <g key={d.label} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
                  <rect x={pad.left + band * i} y={pad.top} width={band} height={h} fill="transparent" />
                  <path
                    d={path}
                    fill={d.highlight ? highlightColor : color}
                    opacity={hover === null || hover === i ? 1 : 0.45}
                    style={{ transformBox: 'fill-box', transformOrigin: 'bottom', animation: `grow-y 0.8s var(--ease-out-expo) ${i * 40}ms both`, transition: 'opacity .2s' }}
                  />
                  {(data.length <= 14 || i % 2 === 0) && (
                    <text x={bx + barW / 2} y={height - 6} textAnchor="middle" className="fill-white/40 text-[10px] font-mono">{d.label}</text>
                  )}
                </g>
              );
            })}
          </svg>
        )}
        {hover !== null && (
          <Tooltip x={pad.left + band * hover + band / 2} y={Math.max(0, y(data[hover].value) - 44)} width={width}>
            <p className="text-white/50 font-mono text-[10px]">{data[hover].label}</p>
            <p className="font-mono font-semibold">{format(data[hover].value)}</p>
          </Tooltip>
        )}
      </div>
      <style>{`@keyframes grow-y{from{transform:scaleY(0)}to{transform:scaleY(1)}}`}</style>
    </div>
  );
}

// ─── Donut (part-to-whole, ≤6 parts) ─────────────────────────────────────────

export interface Slice {
  name: string;
  value: number;
  color?: string;
}

/**
 * `showShare` adds "· N%" after each value; turn it off when values are already percentages.
 * In that case the centre shows the largest part instead of a meaningless 100% total.
 */
export function DonutChart({ data, format = defaultFormat, centerLabel = 'Total', showShare = true }: { data: Slice[]; format?: (v: number) => string; centerLabel?: string; showShare?: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const size = 168;
  const stroke = 22;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const gap = 2 / circ; // 2px surface gap between segments, as a fraction

  let acc = 0;
  const slices = data.map((d, i) => {
    const frac = d.value / total;
    const start = acc;
    acc += frac;
    return { ...d, color: d.color ?? SERIES[i], frac, start };
  });
  const active = hover !== null ? slices[hover] : showShare ? null : slices.reduce((a, b) => (b.value > a.value ? b : a));

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" role="img" aria-label={`Breakdown: ${data.map((d) => `${d.name} ${Math.round((d.value / total) * 100)}%`).join(', ')}`}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={stroke} />
          {slices.map((s, i) => (
            <circle
              key={s.name}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={s.color}
              strokeWidth={hover === i ? stroke + 6 : stroke}
              strokeDasharray={`${Math.max(0, s.frac - gap) * circ} ${circ}`}
              strokeDashoffset={-s.start * circ}
              opacity={hover === null || hover === i ? 1 : 0.4}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
              style={{ transition: 'stroke-width .25s, opacity .25s', animation: `donut-in 1s var(--ease-out-expo) ${i * 90}ms both`, cursor: 'pointer' }}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-[10px] uppercase tracking-wider text-white/45">{active ? active.name : centerLabel}</span>
          <span className="font-display font-bold text-xl text-white">{format(active ? active.value : total)}</span>
          {active && showShare && <span className="text-[11px] font-mono text-white/55">{(active.frac * 100).toFixed(1)}%</span>}
        </div>
      </div>
      <ul className="flex-1 w-full space-y-1.5">
        {slices.map((s, i) => (
          <li
            key={s.name}
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover(null)}
            className={`flex items-center justify-between gap-3 text-[12px] px-2 py-1 rounded-md transition-colors ${hover === i ? 'bg-white/5' : ''}`}
          >
            <span className="flex items-center gap-2 text-white/75 min-w-0">
              <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: s.color }} />
              <span className="truncate">{s.name}</span>
            </span>
            <span className="font-mono text-white/90 shrink-0">
              {format(s.value)}
              {showShare && <span className="text-white/40"> · {(s.frac * 100).toFixed(0)}%</span>}
            </span>
          </li>
        ))}
      </ul>
      <style>{`@keyframes donut-in{from{stroke-dasharray:0 ${circ}}}`}</style>
    </div>
  );
}

// ─── Radial gauge (single score) ─────────────────────────────────────────────

export function Gauge({ value, max = 100, label, color = SERIES[2], suffix = '' }: { value: number; max?: number; label: string; color?: string; suffix?: string }) {
  const size = 150;
  const stroke = 12;
  const r = (size - stroke) / 2;
  const arc = Math.PI * r; // half circle
  const frac = Math.max(0, Math.min(1, value / max));
  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size / 2 + stroke} viewBox={`0 0 ${size} ${size / 2 + stroke}`} role="img" aria-label={`${label}: ${value}${suffix} of ${max}`}>
        <path d={`M${stroke / 2},${size / 2} A${r},${r} 0 0 1 ${size - stroke / 2},${size / 2}`} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} strokeLinecap="round" />
        <path
          d={`M${stroke / 2},${size / 2} A${r},${r} 0 0 1 ${size - stroke / 2},${size / 2}`}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${arc * frac} ${arc}`}
          style={{ animation: 'gauge-in 1.3s var(--ease-out-expo) both' }}
        />
      </svg>
      <div className="-mt-9 text-center">
        <p className="font-display font-bold text-3xl text-white tabular">{value}{suffix}</p>
        <p className="text-[11px] text-white/50 mt-0.5">{label}</p>
      </div>
      <style>{`@keyframes gauge-in{from{stroke-dasharray:0 ${arc}}}`}</style>
    </div>
  );
}

// ─── Ranked horizontal bars (HTML) ───────────────────────────────────────────

export interface BarListItem {
  label: string;
  value: number;
  sub?: string;
  id?: string;
}

export function BarList({ items, format = defaultFormat, color = SERIES[0], onSelect, max: maxProp }: { items: BarListItem[]; format?: (v: number) => string; color?: string; onSelect?: (item: BarListItem) => void; max?: number }) {
  const max = maxProp ?? Math.max(...items.map((i) => i.value));
  const Row = onSelect ? 'button' : 'div';
  return (
    <ul className="space-y-1">
      {items.map((it, i) => (
        <li key={it.id ?? it.label}>
          <Row
            {...(onSelect ? { onClick: () => onSelect(it), type: 'button' as const } : {})}
            className={`group w-full text-left grid grid-cols-[minmax(90px,30%)_1fr_auto] items-center gap-3 px-2 py-1.5 rounded-lg transition-colors hover:bg-white/5 ${onSelect ? 'cursor-pointer' : ''}`}
          >
            <span className="min-w-0">
              <span className="block text-[12px] text-white/85 truncate group-hover:text-white">{it.label}</span>
              {it.sub && <span className="block text-[10px] text-white/40 truncate">{it.sub}</span>}
            </span>
            <span className="h-2 rounded-full bg-white/5 overflow-hidden">
              <span
                className="block h-full rounded-full"
                style={{ width: `${(it.value / max) * 100}%`, background: color, transformOrigin: 'left', animation: `grow-x 0.9s var(--ease-out-expo) ${i * 45}ms both` }}
              />
            </span>
            <span className="font-mono text-[12px] text-white/90 tabular">{format(it.value)}</span>
          </Row>
        </li>
      ))}
    </ul>
  );
}

// ─── Sparkline (trend glyph inside stat tiles) ───────────────────────────────

export function Sparkline({ values, color = SERIES[0], height = 34 }: { values: number[]; color?: string; height?: number }) {
  const id = useId().replace(/:/g, '');
  const { line, area } = useMemo(() => {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const pts = values.map((v, i) => [(i / (values.length - 1)) * 100, height - 3 - ((v - min) / (max - min || 1)) * (height - 6)]);
    const l = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join('');
    return { line: l, area: `${l}L100,${height}L0,${height}Z` };
  }, [values, height]);
  return (
    <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="w-full" style={{ height }} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} className="fade-in" />
      <path d={line} fill="none" stroke={color} strokeWidth="1.75" vectorEffect="non-scaling-stroke" pathLength={1} className="draw-on" strokeLinejoin="round" />
    </svg>
  );
}
