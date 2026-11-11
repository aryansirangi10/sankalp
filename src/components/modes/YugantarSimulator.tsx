'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Sliders, RotateCcw, Sparkles } from 'lucide-react';
import { ALL_INDIA_STATES } from '../../lib/indianStates';
import { INDIAN_FY_MONTHS, formatCrCompact } from '../../lib/indianFormatters';
import { stateMonthlyRevenue } from '../../lib/series';
import { AreaChart, SERIES } from '../charts/Charts';
import { ChartCard } from '../charts/ChartCard';
import { CountUp } from '../ui/CountUp';

const BASE_REVENUE = 12847; // ₹ Cr
const BASE_MARGIN = 0.266;
const BASE = { gst: 0, diwali: 28, tier2: 15 };

// Baseline monthly shape (sums the per-state seasonal series), scaled to the base revenue
const BASE_MONTHLY = (() => {
  const raw = INDIAN_FY_MONTHS.map((_, i) => ALL_INDIA_STATES.reduce((sum, s) => sum + stateMonthlyRevenue(s)[i].value, 0));
  const total = raw.reduce((a, b) => a + b, 0);
  return raw.map((v) => (v / total) * BASE_REVENUE);
})();

const PRESETS: { name: string; desc: string; values: typeof BASE }[] = [
  { name: 'Baseline', desc: 'Current plan', values: BASE },
  { name: 'Festive boom', desc: 'Strong Diwali, aggressive Tier-2 push', values: { gst: 0, diwali: 45, tier2: 30 } },
  { name: 'GST rate cut', desc: '−4% GST stimulates demand', values: { gst: -4, diwali: 32, tier2: 18 } },
  { name: 'Slowdown', desc: 'Weak festive season, tax hike', values: { gst: 3, diwali: 14, tier2: 5 } },
];

function simulate({ gst, diwali, tier2 }: typeof BASE) {
  const revenue = BASE_REVENUE * (1 + (diwali - 28) * 0.005 + tier2 * 0.008 - BASE.tier2 * 0.008 - gst * 0.012);
  const margin = BASE_MARGIN + gst * -0.002 + (tier2 - BASE.tier2) * -0.0006;
  const gstCollected = revenue * (0.18 + gst * 0.01);
  // Spread the change across months: Diwali effect lands in Oct–Nov, Tier-2 growth ramps through the year
  const monthly = BASE_MONTHLY.map((v, i) => {
    const festive = i === 6 ? 1 : i === 7 ? 0.5 : 0;
    const ramp = i / 11;
    return v * (1 + (diwali - 28) * 0.02 * festive + (tier2 - BASE.tier2) * 0.016 * ramp - gst * 0.012);
  });
  return { revenue, profit: revenue * margin, margin, gstCollected, monthly };
}

function Slider({ label, value, min, max, onChange, suffix, color, ticks }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; suffix: string; color: string; ticks: [string, string, string] }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="glass-card no-lift p-4 space-y-3">
      <div className="flex justify-between items-center">
        <span className="text-label">{label}</span>
        <span className="font-display font-bold text-lg text-white tabular">{value > 0 && suffix === '%' && min < 0 ? '+' : ''}{value}{suffix}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        aria-label={label}
        className="w-full cursor-pointer h-1.5 rounded-full appearance-none"
        style={{ background: `linear-gradient(90deg, ${color} ${pct}%, rgba(255,255,255,0.1) ${pct}%)`, accentColor: color }}
      />
      <div className="flex justify-between text-[10.5px] text-white/40">
        {ticks.map((t) => <span key={t}>{t}</span>)}
      </div>
    </div>
  );
}

export function YugantarSimulator() {
  const [gst, setGst] = useState(BASE.gst);
  const [diwali, setDiwali] = useState(BASE.diwali);
  const [tier2, setTier2] = useState(BASE.tier2);

  const base = useMemo(() => simulate(BASE), []);
  const sim = useMemo(() => simulate({ gst, diwali, tier2 }), [gst, diwali, tier2]);
  const delta = sim.revenue - base.revenue;
  const apply = (v: typeof BASE) => {
    setGst(v.gst);
    setDiwali(v.diwali);
    setTier2(v.tier2);
  };
  const activePreset = PRESETS.find((p) => p.values.gst === gst && p.values.diwali === diwali && p.values.tier2 === tier2)?.name;

  return (
    <motion.div
      className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 space-y-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-label text-[#FF8C5A]">Spatial · Yugantar</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1.5 flex items-center gap-2.5">
            <Sliders className="w-6 h-6 text-[#FF8C5A]" /> What-if scenario simulator
          </h1>
          <p className="text-[13px] text-white/50 mt-1 max-w-2xl">Move the levers or pick a preset — revenue, profit, GST and the monthly projection update instantly.</p>
        </div>
        <button onClick={() => apply(BASE)} className="btn-secondary text-xs">
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Scenario presets">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            onClick={() => apply(p.values)}
            className={`px-3.5 py-2 rounded-xl text-left border transition-colors duration-300 ${activePreset === p.name ? 'border-[#FF6B35]/60 bg-[#FF6B35]/15 text-white' : 'border-white/10 text-white/60 hover:text-white hover:border-white/25'}`}
            aria-pressed={activePreset === p.name}
          >
            <span className="block text-[12.5px] font-bold">{p.name}</span>
            <span className="block text-[10.5px] text-white/45">{p.desc}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Slider label="GST rate change" value={gst} min={-6} max={6} onChange={setGst} suffix="%" color={SERIES[1]} ticks={['−6% cut', '0% current', '+6% hike']} />
        <Slider label="Diwali festival surge" value={diwali} min={10} max={50} onChange={setDiwali} suffix="%" color={SERIES[5]} ticks={['10% low', '28% base', '50% peak']} />
        <Slider label="Tier-2/3 expansion" value={tier2} min={0} max={40} onChange={setTier2} suffix="%" color={SERIES[2]} ticks={['0%', '15% planned', '40% aggressive']} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Simulated revenue', value: sim.revenue, sub: `${delta >= 0 ? '+' : '−'}₹${Math.abs(Math.round(delta)).toLocaleString('en-IN')} Cr vs baseline`, good: delta >= 0 },
          { label: 'Simulated net profit', value: sim.profit, sub: `Margin ${(sim.margin * 100).toFixed(1)}%`, good: sim.profit >= base.profit },
          { label: 'Simulated GST collection', value: sim.gstCollected, sub: 'Tax liability projection', good: true },
        ].map((k) => (
          <div key={k.label} className="glass-card no-lift p-5">
            <p className="text-label">{k.label}</p>
            <p className="font-display text-4xl font-bold text-white mt-2">
              <CountUp end={Math.round(k.value)} prefix="₹" suffix=" Cr" duration={0.5} />
            </p>
            <p className={`text-[12px] mt-1 ${k.good ? 'text-emerald-400' : 'text-amber-400'}`}>{k.sub}</p>
          </div>
        ))}
      </div>

      <ChartCard
        title="Monthly revenue projection"
        subtitle="₹ Crore · scenario vs baseline plan"
        table={{ columns: ['Month', 'Scenario', 'Baseline'], rows: INDIAN_FY_MONTHS.map((m, i) => [m, Math.round(sim.monthly[i]), Math.round(base.monthly[i])]) }}
        action={<span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-white/45"><Sparkles className="w-3.5 h-3.5" /> Live</span>}
      >
        <AreaChart
          labels={INDIAN_FY_MONTHS}
          series={[
            { name: 'Scenario', values: sim.monthly.map(Math.round), area: true },
            { name: 'Baseline', values: base.monthly.map(Math.round), dashed: true, color: 'rgba(255,255,255,0.45)' },
          ]}
          markers={{ 6: 'Diwali' }}
          format={formatCrCompact}
          height={260}
        />
      </ChartCard>
    </motion.div>
  );
}
