import { INDIAN_FY_MONTHS } from './indianFormatters';
import type { StateData } from './indianStates';

/** Small deterministic PRNG so generated series are stable across renders and reloads. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

// Indian FY seasonality (Apr → Mar): monsoon dip, Diwali peak in Oct, Holi / year-end push in Mar
const SEASONALITY = [0.9, 0.92, 0.95, 0.93, 0.98, 1.03, 1.22, 1.1, 1.02, 0.98, 1.0, 1.12];

/** Monthly revenue (₹ Cr) for a state across the fiscal year, summing to its annual revenue. */
export function stateMonthlyRevenue(st: StateData) {
  const rnd = seeded(hashString(st.code));
  const trend = st.growthYoY / 100;
  const raw = SEASONALITY.map((s, i) => s * (1 + (trend * i) / 11) * (0.96 + rnd() * 0.08));
  const total = raw.reduce((a, b) => a + b, 0);
  return INDIAN_FY_MONTHS.map((m, i) => ({ label: m, value: Math.round((raw[i] / total) * st.revenueCr * 10) / 10 }));
}

/** Same months, previous fiscal year (back-computed from YoY growth). */
export function statePrevYearRevenue(st: StateData) {
  const rnd = seeded(hashString(st.code + ':py'));
  return stateMonthlyRevenue(st).map((p) => ({
    label: p.label,
    value: Math.round((p.value / (1 + st.growthYoY / 100)) * (0.97 + rnd() * 0.06) * 10) / 10,
  }));
}

/** A short random-walk trend ending at `end`, for sparklines. */
export function sparkSeries(key: string, end: number, points = 12, volatility = 0.06) {
  const rnd = seeded(hashString(key));
  const out = [end];
  for (let i = 1; i < points; i++) out.unshift(out[0] * (1 - volatility / 2 + (rnd() - 0.35) * volatility));
  return out.map((v) => Math.round(v * 100) / 100);
}
