'use client';

import React from 'react';
import { Mode31Id, IndianLanguage } from '../../types/sankalp31';
import { Award, DollarSign, LandPlot } from 'lucide-react';

interface UdyamMsmeCenterProps {
  subMode: Mode31Id;
  language?: IndianLanguage;
}

export function UdyamMsmeCenter({ subMode, language = 'EN' }: UdyamMsmeCenterProps) {
  return (
    <div className="min-h-screen bg-[#0A0E1A] text-slate-100 p-6 space-y-6 max-w-[1600px] mx-auto">
      <div className="glass-panel p-6 border border-white/10 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg text-white uppercase">
              {subMode === 'msme_health' && 'MSME HEALTH SCORECARD & CREDIT RISK ANALYTICS'}
              {subMode === 'loan_eligibility' && 'MUDRA & CGTMSE LOAN ELIGIBILITY ESTIMATOR'}
              {subMode === 'govt_schemes' && 'SARKAR SAATHI • GOVT INCENTIVE & SUBSIDY MONITOR'}
            </h2>
            <p className="text-xs text-slate-400">UDYAM registration audit, credit rating, and PLI scheme tracker</p>
          </div>
          <Award className="w-5 h-5 text-amber-400" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 font-mono text-xs">
          <div className="p-5 rounded-2xl bg-black/40 border border-emerald-500/40 space-y-2">
            <span className="font-bold text-emerald-400 uppercase block">MSME HEALTH SCORE</span>
            <div className="text-3xl font-extrabold text-white">92 / 100</div>
            <p className="text-slate-300">Rating: AAA (Low Credit Risk)</p>
          </div>

          <div className="p-5 rounded-2xl bg-black/40 border border-amber-500/40 space-y-2">
            <span className="font-bold text-amber-400 uppercase block">MUDRA LOAN LIMIT</span>
            <div className="text-3xl font-extrabold text-amber-300">₹10.0 Lakh</div>
            <p className="text-slate-300">Tarun Pre-Approved</p>
          </div>

          <div className="p-5 rounded-2xl bg-black/40 border border-cyan-500/40 space-y-2">
            <span className="font-bold text-cyan-400 uppercase block">PLI SUBSIDY CLAIMED</span>
            <div className="text-3xl font-extrabold text-cyan-300">₹4.2 Cr</div>
            <p className="text-slate-300">Govt Incentive Status: Disbursed</p>
          </div>
        </div>
      </div>
    </div>
  );
}
