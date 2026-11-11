import { ALL_INDIA_STATES, GROWTH_COLORS, StateData } from '../../lib/indianStates';
import { formatCrCompact } from '../../lib/indianFormatters';

export type MapMetricId = 'revenue' | 'growth' | 'gst' | 'upi' | 'band';

export interface MapMetric {
  id: MapMetricId;
  label: string;
  description: string;
  value: (s: StateData) => number;
  format: (v: number) => string;
  /** Categorical status colouring instead of the sequential ramp */
  categorical?: boolean;
}

export const MAP_METRICS: MapMetric[] = [
  { id: 'revenue', label: 'Revenue', description: 'FY 2024-25 revenue, ₹ Crore', value: (s) => s.revenueCr, format: formatCrCompact },
  { id: 'growth', label: 'YoY growth', description: 'Revenue growth vs last year', value: (s) => s.growthYoY, format: (v) => `+${v.toFixed(1)}%` },
  { id: 'gst', label: 'GST filing', description: 'Share of GST returns filed on time', value: (s) => s.gstFilingRate, format: (v) => `${v.toFixed(1)}%` },
  { id: 'upi', label: 'UPI share', description: 'UPI share of payment value', value: (s) => s.upiSharePct, format: (v) => `${v.toFixed(0)}%` },
  { id: 'band', label: 'Growth band', description: 'Height = revenue · colour = growth status', value: (s) => s.revenueCr, format: formatCrCompact, categorical: true },
];

export const metricById = (id: MapMetricId) => MAP_METRICS.find((m) => m.id === id)!;

export function metricRange(m: MapMetric) {
  const vals = ALL_INDIA_STATES.map(m.value);
  return { min: Math.min(...vals), max: Math.max(...vals) };
}

/**
 * Normalised 0–1 position of a state on a metric.
 * Revenue spans ~100x, so it uses a square-root scale to keep small states visible.
 */
export function metricNorm(m: MapMetric, s: StateData) {
  const { min, max } = metricRange(m);
  const v = m.value(s);
  if (m.id === 'revenue' || m.id === 'band') return Math.sqrt(v / max);
  return (v - min) / (max - min || 1);
}

// Sequential single-hue ramp (saffron), dark = low → bright = high. Same stops drive the CSS legend.
export const RAMP_STOPS = ['#4a2316', '#d95926', '#ffd2b3'];

const hexToRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const RAMP = RAMP_STOPS.map(hexToRgb);

/** RGB (0–1) for a normalised value on the ramp. */
export function rampColor(t: number): [number, number, number] {
  const x = Math.max(0, Math.min(1, t)) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(x));
  const f = x - i;
  return [0, 1, 2].map((c) => RAMP[i][c] + (RAMP[i + 1][c] - RAMP[i][c]) * f) as [number, number, number];
}

export function stateColor(m: MapMetric, s: StateData): [number, number, number] {
  if (m.categorical) {
    const hex = GROWTH_COLORS[s.growthBand].hex;
    return [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
  }
  return rampColor(metricNorm(m, s));
}
