'use client';

import React, { useState } from 'react';
import { Table2, BarChart3 } from 'lucide-react';

export interface TableData {
  columns: string[];
  rows: (string | number)[][];
}

interface ChartCardProps {
  title: string;
  subtitle?: string;
  /** Data behind the chart, shown in the accessible table view. */
  table?: TableData;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

/** Card frame for a chart with a title and a chart/table toggle. */
export function ChartCard({ title, subtitle, table, action, className = '', children }: ChartCardProps) {
  const [showTable, setShowTable] = useState(false);

  return (
    <section className={`glass-card no-lift p-5 flex flex-col gap-4 ${className}`}>
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display font-bold text-white text-[15px] leading-tight">{title}</h3>
          {subtitle && <p className="text-[11.5px] text-white/45 mt-1">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {action}
          {table && (
            <button
              onClick={() => setShowTable((s) => !s)}
              className="btn-ghost !px-2 !py-1"
              aria-pressed={showTable}
              aria-label={showTable ? 'Show chart' : 'Show data table'}
              title={showTable ? 'Show chart' : 'Show data table'}
            >
              {showTable ? <BarChart3 className="w-3.5 h-3.5" /> : <Table2 className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </header>

      {showTable && table ? (
        <div className="overflow-auto max-h-72 rounded-lg border border-white/10">
          <table className="w-full text-[11.5px] font-mono">
            <thead className="sticky top-0 bg-[#0d1220]">
              <tr>
                {table.columns.map((c) => (
                  <th key={c} className="text-left px-3 py-2 text-white/50 font-semibold">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((r, i) => (
                <tr key={i} className="border-t border-white/5">
                  {r.map((v, j) => (
                    <td key={j} className="px-3 py-1.5 text-white/80">{typeof v === 'number' ? v.toLocaleString('en-IN') : v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-center">{children}</div>
      )}
    </section>
  );
}

/** Legend for ≥2 series — identity never relies on colour alone. */
export function Legend({ items }: { items: { name: string; color: string; dashed?: boolean }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-white/60">
      {items.map((it) => (
        <li key={it.name} className="flex items-center gap-1.5">
          <svg width="16" height="8" aria-hidden="true">
            <line x1="0" y1="4" x2="16" y2="4" stroke={it.color} strokeWidth="2.5" strokeDasharray={it.dashed ? '3 3' : undefined} strokeLinecap="round" />
          </svg>
          {it.name}
        </li>
      ))}
    </ul>
  );
}
