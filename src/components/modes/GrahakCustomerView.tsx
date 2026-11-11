'use client';

import React from 'react';
import { Mode31Id, IndianLanguage } from '../../types/sankalp31';
import { Users } from 'lucide-react';

interface GrahakCustomerViewProps {
  subMode: Mode31Id;
  language?: IndianLanguage;
}

const SEGMENTS = [
  { name: 'Metro Premium', share: 24, ltv: '₹48,200', color: 'bg-[#FF6B35]' },
  { name: 'Tier-2 Aspirational', share: 38, ltv: '₹21,900', color: 'bg-amber-400' },
  { name: 'Rural Value', share: 27, ltv: '₹9,400', color: 'bg-emerald-400' },
  { name: 'B2B Kirana', share: 11, ltv: '₹1.8 Lakh', color: 'bg-cyan-400' },
];

export function GrahakCustomerView({ subMode }: GrahakCustomerViewProps) {
  return (
    <div className="min-h-screen bg-[#0A0E1A] text-slate-100 p-6 space-y-6 max-w-[1600px] mx-auto">
      <div className="glass-panel p-6 border border-white/10 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg text-white uppercase">
              {subMode === 'customer_360' && 'CUSTOMER 360 • UNIFIED GRAHAK PROFILE'}
              {subMode === 'loyalty_yatra' && 'LOYALTY YATRA • REWARDS & REPEAT PURCHASE JOURNEY'}
              {subMode === 'churn_raksha' && 'CHURN RAKSHA • AT-RISK CUSTOMER EARLY WARNING'}
            </h2>
            <p className="text-xs text-slate-400">12.8 Lakh active customers across 36 States/UTs</p>
          </div>
          <Users className="w-5 h-5 text-cyan-400" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 font-mono text-xs">
          {subMode === 'customer_360' && (
            <>
              <Tile title="ACTIVE CUSTOMERS" value="12.8 Lakh" sub="+22.1% YoY" accent="cyan" />
              <Tile title="AVG LIFETIME VALUE" value="₹24,600" sub="Top decile: ₹1.9 Lakh" accent="saffron" />
              <Tile title="NPS SCORE" value="+61" sub="Promoters: 68%" accent="emerald" />
            </>
          )}
          {subMode === 'loyalty_yatra' && (
            <>
              <Tile title="LOYALTY MEMBERS" value="4.2 Lakh" sub="33% of active base" accent="saffron" />
              <Tile title="REPEAT PURCHASE RATE" value="46.8%" sub="Members vs 21% non-members" accent="emerald" />
              <Tile title="POINTS REDEEMED" value="₹18.4 Cr" sub="Diwali redemption peak" accent="cyan" />
            </>
          )}
          {subMode === 'churn_raksha' && (
            <>
              <Tile title="AT-RISK CUSTOMERS" value="38,420" sub="No purchase in 90+ days" accent="saffron" />
              <Tile title="PREDICTED CHURN" value="4.1%" sub="Down from 5.3% last quarter" accent="emerald" />
              <Tile title="REVENUE AT RISK" value="₹212 Cr" sub="Win-back campaign queued" accent="cyan" />
            </>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-label">CUSTOMER SEGMENTS (SHARE OF BASE)</p>
          {SEGMENTS.map((s) => (
            <div key={s.name} className="grid grid-cols-[160px_1fr_90px] items-center gap-3 font-mono text-xs">
              <span className="text-white/80">{s.name}</span>
              <div className="progress-track">
                <div className={`h-full rounded ${s.color}`} style={{ width: `${s.share}%` }} />
              </div>
              <span className="text-right text-white/60">{s.share}% · {s.ltv}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const ACCENTS = {
  saffron: { border: 'border-[#FF6B35]/40', text: 'text-[#FF6B35]' },
  emerald: { border: 'border-emerald-500/40', text: 'text-emerald-400' },
  cyan: { border: 'border-cyan-500/40', text: 'text-cyan-400' },
};

function Tile({ title, value, sub, accent }: { title: string; value: string; sub: string; accent: keyof typeof ACCENTS }) {
  return (
    <div className={`p-5 rounded-2xl bg-black/40 border ${ACCENTS[accent].border} space-y-2`}>
      <span className={`font-bold uppercase block ${ACCENTS[accent].text}`}>{title}</span>
      <div className="text-3xl font-extrabold text-white">{value}</div>
      <p className="text-slate-300">{sub}</p>
    </div>
  );
}
