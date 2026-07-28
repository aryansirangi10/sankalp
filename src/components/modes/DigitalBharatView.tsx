'use client';

import React from 'react';
import { Mode31Id, IndianLanguage } from '../../types/sankalp31';
import { Smartphone, ShoppingBag, Share2 } from 'lucide-react';

interface DigitalBharatViewProps {
  subMode: Mode31Id;
  language?: IndianLanguage;
}

export function DigitalBharatView({ subMode, language = 'EN' }: DigitalBharatViewProps) {
  return (
    <div className="min-h-screen bg-[#0A0E1A] text-slate-100 p-6 space-y-6 max-w-[1600px] mx-auto">
      <div className="glass-panel p-6 border border-white/10 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg text-white uppercase">
              {subMode === 'upi_analytics' && 'UPI & DIGITAL PAYMENTS TELEMETRY (NPCI INTEGRATION)'}
              {subMode === 'ecommerce_dashboard' && 'E-COMMERCE & DIRECT-TO-CONSUMER (D2C) ANALYTICS'}
              {subMode === 'social_commerce' && 'SOCIAL COMMERCE & WHATSAPP COMMERCE ANALYTICS'}
            </h2>
            <p className="text-xs text-slate-400">Real-time payment gateway, checkout conversion & WhatsApp orders</p>
          </div>
          <Smartphone className="w-5 h-5 text-cyan-400" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 font-mono text-xs">
          <div className="p-5 rounded-2xl bg-black/40 border border-cyan-500/40 space-y-2">
            <span className="font-bold text-cyan-400 uppercase block">UPI DAILY VOLUME</span>
            <div className="text-3xl font-extrabold text-white">₹842 Cr/day</div>
            <p className="text-slate-300">Share of Total Sales: 68%</p>
          </div>

          <div className="p-5 rounded-2xl bg-black/40 border border-[#FF6B35]/40 space-y-2">
            <span className="font-bold text-[#FF6B35] uppercase block">D2C CONVERSION RATE</span>
            <div className="text-3xl font-extrabold text-white">4.85%</div>
            <p className="text-slate-300">Avg Order Value: ₹2,450</p>
          </div>

          <div className="p-5 rounded-2xl bg-black/40 border border-emerald-500/40 space-y-2">
            <span className="font-bold text-emerald-400 uppercase block">WHATSAPP COMMERCE ORDERS</span>
            <div className="text-3xl font-extrabold text-emerald-300">14,280 / day</div>
            <p className="text-slate-300">Repeat Customer Rate: 42%</p>
          </div>
        </div>
      </div>
    </div>
  );
}
