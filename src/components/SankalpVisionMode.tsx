'use client';
import React, { useEffect, useRef, useState } from 'react';
import { SankalpEngine } from '../engine/SankalpEngine';
import { HEADER_HEIGHT_PX } from './SankalpHeader31';
import { India3DMap } from './spatial/India3DMap';
import { KpiPillars } from './spatial/KpiPillars';
import { AiSwaram } from './spatial/AiSwaram';
import { DhyanMode } from './spatial/DhyanMode';
import { StateData, GROWTH_COLORS } from '../lib/indianStates';
import { Move3d, MapPin, TrendingUp } from 'lucide-react';

const DEFAULT_KPIS = {
  revenue: '₹12,847 Cr',
  revenueChange: '12.5%',
  profit: '₹3,421 Cr',
  margin: '26.6%',
  customers: '12.8 Lakh',
  digitalPercent: '68%',
  upiShare: '₹842 Cr',
};

export function SankalpVisionMode({ dhyanOnStart = false }: { dhyanOnStart?: boolean }) {
  const [engine, setEngine]           = useState<SankalpEngine | null>(null);
  const [hoveredState, setHoveredState] = useState<StateData | null>(null);
  const [webglError, setWebglError]   = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    let eng: SankalpEngine;
    try {
      eng = new SankalpEngine(containerRef.current, 'map');
    } catch (err) {
      console.error('WebGL initialisation failed', err);
      setWebglError(true);
      return;
    }
    setEngine(eng);
    return () => {
      eng.destroy();
      setEngine(null);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 bg-[#030810] select-none" style={{ top: HEADER_HEIGHT_PX }}>
      <div ref={containerRef} className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing" />

      {engine && <India3DMap engine={engine} onStateHover={setHoveredState} />}

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-white/60 font-mono">
          3D view needs WebGL, which isn&apos;t available in this browser. Try enabling hardware acceleration.
        </div>
      )}

      {/* Top KPI bar */}
      <KpiPillars kpiData={DEFAULT_KPIS} />

      {/* State hover tooltip */}
      {hoveredState && (
        <div
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 pointer-events-none"
          style={{
            background: 'rgba(5,10,28,0.95)',
            border: `1px solid ${GROWTH_COLORS[hoveredState.growthBand].border}`,
            borderRadius: '1rem',
            padding: '16px 24px',
            minWidth: 'min(320px, calc(100vw - 32px))',
            boxShadow: `0 8px 40px rgba(0,0,0,0.6), 0 0 24px ${GROWTH_COLORS[hoveredState.growthBand].bg}`,
          }}
        >
          <div className="flex items-start justify-between gap-4 mb-3">
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', color: 'white', letterSpacing: '-0.02em' }}>
                {hoveredState.name}
              </h3>
              <p style={{ fontFamily: 'var(--font-hindi)', fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>
                {hoveredState.nameHi} • {hoveredState.isUT ? 'Union Territory' : 'State'} • GST {hoveredState.gstCode}
              </p>
            </div>
            <span
              className="flex items-center gap-1"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                fontWeight: 700,
                color: GROWTH_COLORS[hoveredState.growthBand].text,
                background: GROWTH_COLORS[hoveredState.growthBand].bg,
                border: `1px solid ${GROWTH_COLORS[hoveredState.growthBand].border}`,
                padding: '2px 8px',
                borderRadius: '100px',
              }}
            >
              <TrendingUp className="w-3 h-3" />
              {hoveredState.growthBand.replace('_', ' ')}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'REVENUE', value: `₹${hoveredState.revenueCr >= 1000 ? (hoveredState.revenueCr/1000).toFixed(1)+'K' : hoveredState.revenueCr.toFixed(0)} Cr`, color: '#FF6B35' },
              { label: 'GROWTH', value: `+${hoveredState.growthYoY}% YoY`, color: GROWTH_COLORS[hoveredState.growthBand].text },
              { label: 'GST FILED', value: `${hoveredState.gstFilingRate}%`, color: '#00C87A' },
              { label: 'EBITDA', value: `${hoveredState.ebitdaMargin}%`, color: '#3B82F6' },
              { label: 'UPI SHARE', value: `${hoveredState.upiSharePct}%`, color: '#8B5CF6' },
              { label: 'RETAILERS', value: hoveredState.activeRetailers.toLocaleString('en-IN'), color: '#F59E0B' },
            ].map((kpi, i) => (
              <div key={i}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase' }}>{kpi.label}</p>
                <p style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '13px', color: kpi.color, marginTop: '2px' }}>{kpi.value}</p>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>
              <MapPin className="w-3 h-3" /> {hoveredState.topCity}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>
              Top: {hoveredState.topProduct}
            </span>
          </div>
        </div>
      )}

      {/* Legend */}
      <div
        className="fixed bottom-4 left-6 z-30 hidden sm:flex gap-3 items-center"
        style={{
          background: 'rgba(5,8,20,0.88)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: '0.75rem',
          padding: '8px 14px',
        }}
      >
        {[
          { label: 'HIGH GROWTH', color: '#00C87A' },
          { label: 'OPTIMAL', color: '#3B82F6' },
          { label: 'MONITOR', color: '#F59E0B' },
          { label: 'RECOVERY', color: '#EF4444' },
        ].map((band) => (
          <span key={band.label} className="flex items-center gap-1.5" style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'rgba(255,255,255,0.55)', letterSpacing: '0.08em' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: band.color, display: 'inline-block' }} />
            {band.label}
          </span>
        ))}
      </div>

      {/* Controls hint */}
      <footer className="fixed bottom-16 right-6 z-30 pointer-events-none text-[10px] font-mono text-white/30 hidden md:flex gap-4">
        <span className="flex items-center gap-1 text-[#FF6B35]"><Move3d className="w-3 h-3"/> Drag to Rotate</span>
        <span>Scroll to Zoom</span>
        <span>Hover State for Details</span>
      </footer>

      <AiSwaram />
      <DhyanMode initialActive={dhyanOnStart} />
    </div>
  );
}
