'use client';

import React from 'react';
import { Mode31Id, IndianLanguage } from '../../types/sankalp31';
import { BharatDarshanMode } from '../BharatDarshanMode';
import { FileText, Calendar, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface KarTaxationCenterProps {
  subMode: Mode31Id;
  language?: IndianLanguage;
}

export function KarTaxationCenter({ subMode, language = 'EN' }: KarTaxationCenterProps) {
  if (subMode === 'gst_command_center') {
    return <BharatDarshanMode />;
  }

  return (
    <div className="min-h-screen bg-[#0A0E1A] text-slate-100 p-6 space-y-6 max-w-[1600px] mx-auto">
      <div className="glass-panel p-6 border border-white/10 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg text-white uppercase">
              {subMode === 'itc_optimizer' && 'INPUT TAX CREDIT (ITC) OPTIMIZER & RECONCILIATION'}
              {subMode === 'compliance_calendar' && 'STATUTORY COMPLIANCE CALENDAR (GST, TDS, PF, ROC)'}
            </h2>
            <p className="text-xs text-slate-400">Automated Indian tax filing schedule & ITC ledger optimization</p>
          </div>
          <Calendar className="w-5 h-5 text-emerald-400" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 rounded-2xl bg-black/40 border border-emerald-500/40 space-y-2">
            <span className="font-bold text-emerald-400 text-xs uppercase block">GSTR-3B MONTHLY FILING</span>
            <div className="text-2xl font-bold text-white font-mono">DUE: 20th NEXT MONTH</div>
            <p className="text-xs text-slate-300">Status: 100% On-time Filing Record</p>
          </div>

          <div className="p-5 rounded-2xl bg-black/40 border border-amber-500/40 space-y-2">
            <span className="font-bold text-amber-400 text-xs uppercase block">TDS DEPOSIT (SECTION 194C/J)</span>
            <div className="text-2xl font-bold text-white font-mono">DUE: 7th EVERY MONTH</div>
            <p className="text-xs text-slate-300">Status: ₹14.2 Lakh Deposited</p>
          </div>

          <div className="p-5 rounded-2xl bg-black/40 border border-cyan-500/40 space-y-2">
            <span className="font-bold text-cyan-400 text-xs uppercase block">ADVANCE TAX INSTALLMENT</span>
            <div className="text-2xl font-bold text-white font-mono">15th JUN / SEP / DEC / MAR</div>
            <p className="text-xs text-slate-300">Status: Q4 Installment Paid</p>
          </div>
        </div>
      </div>
    </div>
  );
}
