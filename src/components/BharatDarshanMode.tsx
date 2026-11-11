'use client';

import React, { useState } from 'react';
import { Globe, FileText, Network } from 'lucide-react';
import { ALL_INDIA_STATES } from '../lib/indianStates';

const MAX_REVENUE_CR = Math.max(...ALL_INDIA_STATES.map((s) => s.revenueCr));

type BharatTab = 'map' | 'gst' | 'network';

export function BharatDarshanMode({ initialTab = 'map' }: { initialTab?: BharatTab }) {
  const [activeTab, setActiveTab] = useState<BharatTab>(initialTab);

  return (
    <div className="min-h-screen bg-[#0A0E1A] text-slate-100 p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Tab Switcher: Bharat Darshan Map vs Kar Analytics GST vs Vyapar Setu Network */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setActiveTab('map')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'map'
                ? 'bg-gradient-to-r from-[#FF6B35] to-[#1B2A4A] text-white shadow-lg'
                : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            <Globe className="w-4 h-4" /> Bharat Darshan (36 States/UTs)
          </button>

          <button
            onClick={() => setActiveTab('gst')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'gst'
                ? 'bg-gradient-to-r from-[#FF6B35] to-[#1B2A4A] text-white shadow-lg'
                : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" /> Kar Analytics (GST Dashboard)
          </button>

          <button
            onClick={() => setActiveTab('network')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'network'
                ? 'bg-gradient-to-r from-[#FF6B35] to-[#1B2A4A] text-white shadow-lg'
                : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            <Network className="w-4 h-4" /> Vyapar Setu (Distributor Network)
          </button>
        </div>

        <span className="text-xs font-mono text-amber-400">STATE REGISTRATION CODE: 27AAACS1234F1Z5</span>
      </div>

      {/* Tab 1: Bharat Darshan Regional State Map Table */}
      {activeTab === 'map' && (
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-white">BHARAT DARSHAN • STATE & TERRITORY PERFORMANCE</h3>
              <p className="text-xs text-white/50 mt-0.5">All 28 States + 8 Union Territories — FY 2024-25</p>
            </div>
            <span className="badge-success">36 Active Regions</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-1 max-h-[60vh] overflow-y-auto pr-1">
            {ALL_INDIA_STATES.map((st) => (
              <div
                key={st.code}
                className="state-row space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white text-sm">{st.name}</span>
                    {st.isUT && <span className="ml-1 text-[9px] text-violet-400 font-mono">[UT]</span>}
                  </div>
                  <span className="text-[9px] font-mono text-white/30">GST {st.gstCode}</span>
                </div>

                <div className="text-xl font-bold text-[#FF6B35] font-mono">
                  ₹{st.revenueCr >= 1000 ? (st.revenueCr/1000).toFixed(1) + 'K' : st.revenueCr.toFixed(0)} Cr
                </div>

                <div className="flex items-center justify-between text-[10px] text-white/40 font-mono">
                  <span className="text-emerald-400">+{st.growthYoY}% YoY</span>
                  <span>{st.topCity}</span>
                </div>

                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${Math.min(100, (st.revenueCr / MAX_REVENUE_CR) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Kar Analytics GST Dashboard */}
      {activeTab === 'gst' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'TOTAL GST LIABILITY', value: '₹3,154 Cr', sub: 'Current Financial Year', color: 'text-white' },
              { label: 'CGST + SGST (INTRA)', value: '₹1,156 Cr', sub: '50/50 Tax Split', color: 'text-cyan-400' },
              { label: 'IGST (INTER-STATE)', value: '₹842 Cr', sub: 'Integrated GST', color: 'text-purple-400' },
              { label: 'ITC CLAIMED', value: '₹2,980 Cr', sub: '98.6% Claimed', color: 'text-emerald-400' },
            ].map((card, i) => (
              <div key={i} className="glass-card p-4">
                <p className="text-label mb-2">{card.label}</p>
                <p className={`text-kpi-value ${card.color}`}>{card.value}</p>
                <p className="text-mono-sm text-white/40 mt-1">{card.sub}</p>
              </div>
            ))}
          </div>

          <div className="glass-card p-5 space-y-3">
            <h3 className="font-display font-bold text-white text-base">GST SLAB BREAKDOWN</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { slab: '5% — FMCG', taxable: '₹420 Cr', tax: '₹21 Cr', w: 15 },
                { slab: '12% — Apparel', taxable: '₹350 Cr', tax: '₹42 Cr', w: 25 },
                { slab: '18% — Electronics', taxable: '₹650 Cr', tax: '₹117 Cr', w: 45 },
                { slab: '28% — Automotive', taxable: '₹155 Cr', tax: '₹43 Cr', w: 15 },
              ].map((s, i) => (
                <div key={i} className="state-row space-y-2">
                  <span className="text-amber-400 font-bold text-xs font-mono block">{s.slab}</span>
                  <div className="text-white text-xs font-mono">Taxable: {s.taxable}</div>
                  <div className="text-emerald-400 text-xs font-mono">GST: {s.tax}</div>
                  <div className="progress-track"><div className="progress-fill" style={{ width: `${s.w}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Vyapar Setu Distributor Network */}
      {activeTab === 'network' && (
        <div className="glass-card p-5 space-y-4">
          <div>
            <h3 className="font-display font-bold text-white text-base">VYAPAR SETU • DISTRIBUTOR NETWORK</h3>
            <p className="text-mono-sm text-white/40">500+ Dealers · Outstanding Payment Aging · Credit Limits</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { name: 'Surat Vyapar Hub Pvt Ltd', state: 'Gujarat', credit: '₹50 Lakh', out: '₹12 Lakh', aging: '30 Days', ok: true },
              { name: 'Mumbai Retail Network Agency', state: 'Maharashtra', credit: '₹80 Lakh', out: '₹24 Lakh', aging: '60 Days', ok: false },
              { name: 'Bengaluru Tech Distributors', state: 'Karnataka', credit: '₹65 Lakh', out: '₹15 Lakh', aging: '30 Days', ok: true },
              { name: 'Delhi Premier Distributors', state: 'Delhi NCR', credit: '₹120 Lakh', out: '₹38 Lakh', aging: '45 Days', ok: false },
              { name: 'Chennai Southern Traders', state: 'Tamil Nadu', credit: '₹45 Lakh', out: '₹8 Lakh', aging: '15 Days', ok: true },
              { name: 'Jaipur Heritage Wholesale', state: 'Rajasthan', credit: '₹35 Lakh', out: '₹11 Lakh', aging: '30 Days', ok: true },
            ].map((dist, idx) => (
              <div key={idx} className="state-row space-y-2 font-mono text-xs">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-white text-[12px] leading-tight">{dist.name}</span>
                  <span className={dist.ok ? 'badge-success' : 'badge-warning'}>{dist.ok ? 'On-Time' : 'Overdue'}</span>
                </div>
                <div className="text-white/40">State: <span className="text-white/70">{dist.state}</span></div>
                <div className="flex justify-between">
                  <span className="text-white/40">Credit: <span className="text-cyan-400">{dist.credit}</span></span>
                  <span className="text-white/40">Due: <span className="text-amber-400">{dist.out}</span></span>
                </div>
                <div className="text-white/40">Aging: <span className="text-emerald-400">{dist.aging}</span></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
