'use client';

import React, { memo } from 'react';
import { TrendingUp } from 'lucide-react';

interface KpiPillarsProps {
  kpiData: {
    revenue: string;
    revenueChange: string;
    profit: string;
    margin: string;
    customers: string;
    digitalPercent: string;
    upiShare: string;
  };
}

const cards = (k: KpiPillarsProps['kpiData']) => [
  { label: 'Revenue', sublabel: 'कुल राजस्व', value: k.revenue, change: `+${k.revenueChange}`, color: '#FF8C5A' },
  { label: 'Net profit', sublabel: 'शुद्ध लाभ', value: k.profit, change: `${k.margin} margin`, color: '#19c48a' },
  { label: 'Customers', sublabel: 'ग्राहक', value: k.customers, change: '+22.1% YoY', color: '#3987e5' },
  { label: 'Digital', sublabel: 'डिजिटल भारत', value: k.digitalPercent, change: `UPI ${k.upiShare}/day`, color: '#9085e9' },
];

/** Compact KPI strip floating over the 3D map. */
export const KpiPillars = memo(function KpiPillars({ kpiData }: KpiPillarsProps) {
  return (
    <div className="absolute top-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-3xl grid grid-cols-2 md:grid-cols-4 gap-2 z-20 pointer-events-none">
      {cards(kpiData).map((card, i) => (
        <div
          key={card.label}
          className="pointer-events-auto rounded-xl px-3 py-2.5 border border-white/[0.08] bg-[#060a1a]/90 shadow-[0_8px_30px_rgba(0,0,0,0.45)] fade-in"
          style={{ animationDelay: `${0.6 + i * 0.08}s` }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-white/45 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: card.color, boxShadow: `0 0 8px ${card.color}` }} />
              {card.label}
            </span>
            <span className="hidden xl:flex items-center gap-0.5 text-[10px] text-white/55 font-mono whitespace-nowrap">
              <TrendingUp className="w-3 h-3" /> {card.change}
            </span>
          </div>
          <p className="font-display font-bold text-[1.2rem] leading-tight text-white mt-0.5">{card.value}</p>
          <p className="text-[10px] text-white/30">{card.sublabel}</p>
        </div>
      ))}
    </div>
  );
});
