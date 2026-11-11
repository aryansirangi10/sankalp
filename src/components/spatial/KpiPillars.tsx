'use client';

import React, { memo } from 'react';
import { TrendingUp, TrendingDown, Minus, ArrowUpRight } from 'lucide-react';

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

const cards = (kpiData: KpiPillarsProps['kpiData']) => [
  {
    label: 'TOTAL REVENUE',
    sublabel: 'कुल राजस्व',
    value: kpiData.revenue,
    change: kpiData.revenueChange,
    trend: 'up',
    color: '#FF6B35',
    glow: 'rgba(255,107,53,0.2)',
  },
  {
    label: 'NET PROFIT',
    sublabel: 'शुद्ध लाभ',
    value: kpiData.profit,
    change: kpiData.margin + ' margin',
    trend: 'up',
    color: '#00C87A',
    glow: 'rgba(0,200,122,0.2)',
  },
  {
    label: 'ACTIVE CUSTOMERS',
    sublabel: 'ग्राहक',
    value: kpiData.customers,
    change: '+22.1% YoY',
    trend: 'up',
    color: '#3B82F6',
    glow: 'rgba(59,130,246,0.2)',
  },
  {
    label: 'DIGITAL BHARAT',
    sublabel: 'डिजिटल भारत',
    value: kpiData.digitalPercent,
    change: 'UPI: ' + kpiData.upiShare,
    trend: 'up',
    color: '#8B5CF6',
    glow: 'rgba(139,92,246,0.2)',
  },
];

const TrendIcon = ({ trend }: { trend: string }) => {
  if (trend === 'up')   return <TrendingUp   className="w-3.5 h-3.5" />;
  if (trend === 'down') return <TrendingDown  className="w-3.5 h-3.5" />;
  return <Minus className="w-3.5 h-3.5" />;
};

export const KpiPillars = memo(function KpiPillars({ kpiData }: KpiPillarsProps) {
  const items = cards(kpiData);

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-5xl grid grid-cols-2 md:grid-cols-4 gap-3 z-20 pointer-events-none">
      {items.map((card, i) => (
        <div
          key={i}
          className="pointer-events-auto rounded-2xl p-3 sm:p-4 border"
          style={{
            // Opaque instead of backdrop-blur: blurring a live WebGL canvas costs a full re-blur every frame
            background: 'rgba(5,8,25,0.9)',
            borderColor: 'rgba(255,255,255,0.07)',
            boxShadow: `0 8px 32px rgba(0,0,0,0.5), 0 0 20px ${card.glow}`,
          }}
        >
          {/* Label */}
          <div className="flex items-center justify-between mb-1">
            <p style={{ fontSize: '9px', fontFamily: 'var(--font-mono)', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>
              {card.label}
            </p>
            <span
              className="flex items-center gap-0.5"
              style={{ color: card.color, fontSize: '10px', fontFamily: 'var(--font-mono)' }}
            >
              <TrendIcon trend={card.trend} />
              {card.change}
            </span>
          </div>

          {/* Value */}
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.15rem', lineHeight: 1, color: card.color }}>
            {card.value}
          </p>

          {/* Hindi sublabel */}
          <p style={{ fontFamily: 'var(--font-hindi)', fontSize: '10px', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>
            {card.sublabel}
          </p>

          {/* Accent bar */}
          <div style={{ height: '2px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${65 + i * 8}%`, background: card.color, borderRadius: '2px', transition: 'width 1.2s ease' }} />
          </div>
        </div>
      ))}
    </div>
  );
});
