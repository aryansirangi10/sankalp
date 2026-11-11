import React from 'react';
import {
  Briefcase, Map, Building2, Hash, Landmark, Receipt, Calculator, CalendarClock, Network, Truck, Boxes,
  Users, Gift, ShieldAlert, Smartphone, ShoppingBag, MessageCircle, Award, BadgeIndianRupee, Scale,
  Bot, Siren, FileText, Flame, CalendarRange, Megaphone,
} from 'lucide-react';
import type { Mode31Id } from '../../types/sankalp31';
import { ALL_INDIA_STATES, TIER_1_CITIES, TIER_2_CITIES } from '../../lib/indianStates';
import { INDIAN_FY_MONTHS as M } from '../../lib/indianFormatters';
import { stateMonthlyRevenue, sparkSeries } from '../../lib/series';
import { SERIES } from '../charts/Charts';
import type { ModeConfig } from './ModeDashboard';
import { AiSahayakChat } from './AiSahayakChat';

// ─── Derived national figures ────────────────────────────────────────────────

const REGION: Record<string, string> = {
  JK: 'North', LA: 'North', HP: 'North', PB: 'North', CH: 'North', HR: 'North', DL: 'North', UK: 'North', UP: 'North', RJ: 'North',
  GJ: 'West', MH: 'West', GA: 'West', DN: 'West',
  KA: 'South', TN: 'South', KL: 'South', AP: 'South', TS: 'South', PY: 'South', LK: 'South',
  WB: 'East', OD: 'East', BH: 'East', GK: 'East', AN: 'East',
  MP: 'Central', CG: 'Central',
  AS: 'North-East', AR: 'North-East', MN: 'North-East', ML: 'North-East', MZ: 'North-East', NL: 'North-East', TR: 'North-East', SK: 'North-East',
};

const byRegion = Object.entries(
  ALL_INDIA_STATES.reduce<Record<string, number>>((acc, s) => {
    acc[REGION[s.code] ?? 'Other'] = (acc[REGION[s.code] ?? 'Other'] ?? 0) + s.revenueCr;
    return acc;
  }, {})
)
  .sort((a, b) => b[1] - a[1])
  .map(([name, value]) => ({ name, value: Math.round(value) }));

const monthlyNational = M.map((_, i) => Math.round(ALL_INDIA_STATES.reduce((sum, s) => sum + stateMonthlyRevenue(s)[i].value, 0)));
const monthlyPrev = monthlyNational.map((v, i) => Math.round(v / (1.12 + (i % 3) * 0.004)));
const sortedBy = (k: 'revenueCr' | 'growthYoY' | 'gstFilingRate' | 'upiSharePct') => [...ALL_INDIA_STATES].sort((a, b) => b[k] - a[k]);
const stateItems = (k: 'revenueCr' | 'growthYoY' | 'gstFilingRate' | 'upiSharePct', n = 10, asc = false) =>
  (asc ? sortedBy(k).reverse() : sortedBy(k)).slice(0, n).map((s) => ({ id: s.code, label: s.name, sub: s.topCity, value: s[k] }));
const ramp = (start: number, end: number, n = 12) => Array.from({ length: n }, (_, i) => Math.round((start + ((end - start) * i) / (n - 1)) * 10) / 10);

const icon = (I: React.ComponentType<{ className?: string }>) => <I className="w-5 h-5" />;

// ─── Configs ─────────────────────────────────────────────────────────────────

export const MODE_CONFIGS: Partial<Record<Mode31Id, ModeConfig>> = {
  investor_relations: {
    eyebrow: 'Executive · Investor Relations',
    title: 'Investor Relations & Shareholding',
    subtitle: 'Quarterly results, shareholding pattern and valuation versus the listed FMCG peer set. NSE: STARKINDIA · BSE: 543210.',
    icon: icon(Briefcase),
    stats: [
      { label: 'Market cap', value: 84210, prefix: '₹', suffix: ' Cr', delta: '+21% YoY', spark: sparkSeries('mcap', 84210) },
      { label: 'EPS (TTM)', value: 42.5, prefix: '₹', delta: '+18.3%', spark: sparkSeries('eps', 42.5) },
      { label: 'P/E multiple', value: 24.5, suffix: 'x', delta: 'Peers 28.2x', spark: sparkSeries('pe', 24.5, 12, 0.04) },
      { label: 'Dividend yield', value: 1.8, suffix: '%', delta: '+0.2 pts', spark: sparkSeries('div', 1.8, 12, 0.03) },
    ],
    panels: [
      { kind: 'donut', title: 'Shareholding pattern', subtitle: 'As of 31 March · % of equity', format: 'pct', centerLabel: 'Equity', data: [
        { name: 'Promoters', value: 54.2 }, { name: 'FII', value: 22.8 }, { name: 'DII (MF & LIC)', value: 14.6 }, { name: 'Retail', value: 8.4 },
      ] },
      { kind: 'bar', title: 'Quarterly net profit', subtitle: '₹ Crore, last 8 quarters', format: 'cr', data: [
        { label: 'Q1 24', value: 642 }, { label: 'Q2 24', value: 688 }, { label: 'Q3 24', value: 902 }, { label: 'Q4 24', value: 760 },
        { label: 'Q1 25', value: 741 }, { label: 'Q2 25', value: 812 }, { label: 'Q3 25', value: 1052 }, { label: 'Q4 25', value: 816 },
      ] },
      { kind: 'barlist', title: 'P/E vs listed peers', subtitle: 'Lower is cheaper', format: 'x', items: [
        { label: 'Peer A (FMCG)', value: 52.1 }, { label: 'Peer B (FMCG)', value: 41.4 }, { label: 'Peer average', value: 28.2 }, { label: 'SANKALP (Stark India)', value: 24.5 }, { label: 'Peer C (Consumer)', value: 21.7 },
      ] },
      { kind: 'status', title: 'SEBI & listing compliance', rows: [
        { title: 'Q4 results filed', detail: 'Regulation 33 financial results submitted to NSE/BSE', level: 'good', meta: '28 Apr' },
        { title: 'Shareholding pattern', detail: 'Regulation 31 quarterly disclosure', level: 'good', meta: '21 Apr' },
        { title: 'AGM notice', detail: 'Annual General Meeting notice due 21 days before the meeting', level: 'warning', meta: 'Due 9 Aug' },
      ] },
    ],
  },

  state_explorer: {
    eyebrow: 'Bharat Darshan · State Explorer',
    title: 'All 28 States & 8 Union Territories',
    subtitle: 'Click any state to open its full profile — monthly trend, KPIs versus the national average and its spot on the 3D map.',
    icon: icon(Map),
    stats: [
      { label: 'Regions online', value: ALL_INDIA_STATES.length, delta: 'All live' },
      { label: 'High-growth states', value: ALL_INDIA_STATES.filter((s) => s.growthBand === 'HIGH_GROWTH').length, delta: '>15% YoY' },
      { label: 'Top state share', value: Math.round((sortedBy('revenueCr')[0].revenueCr / ALL_INDIA_STATES.reduce((a, s) => a + s.revenueCr, 0)) * 1000) / 10, suffix: '%', delta: sortedBy('revenueCr')[0].name },
      { label: 'Need attention', value: ALL_INDIA_STATES.filter((s) => s.growthBand === 'RECOVERY' || s.growthBand === 'MONITOR').length, delta: 'Monitor / Recovery', good: false },
    ],
    panels: [
      { kind: 'barlist', title: 'Revenue leaderboard', subtitle: 'FY 2024-25 · click a state for details', format: 'cr', states: true, items: stateItems('revenueCr', 36) },
      { kind: 'donut', title: 'Revenue by region', subtitle: '₹ Crore, FY 2024-25', format: 'cr', data: byRegion },
      { kind: 'barlist', title: 'Fastest growing', subtitle: 'YoY revenue growth', format: 'pct', color: SERIES[2], states: true, items: stateItems('growthYoY', 8) },
    ],
  },

  city_analytics: {
    eyebrow: 'Bharat Darshan · City Analytics',
    title: 'City Analytics — Tier 1, 2 & 3',
    subtitle: 'Order velocity by city and the shift of demand towards Tier-2 and Tier-3 markets.',
    icon: icon(Building2),
    stats: [
      { label: 'Cities with sales', value: 4127, delta: '+312 this year', spark: sparkSeries('cities', 4127) },
      { label: 'Tier-1 orders / min', value: TIER_1_CITIES.reduce((a, c) => a + c.salesPerMin, 0), delta: 'Live' },
      { label: 'Tier-2 orders / min', value: TIER_2_CITIES.reduce((a, c) => a + c.salesPerMin, 0), delta: '+28% YoY' },
      { label: 'Tier-2/3 share', value: 41.6, suffix: '%', delta: '+6.2 pts', spark: ramp(35.4, 41.6) },
    ],
    panels: [
      { kind: 'barlist', title: 'Orders per minute by city', subtitle: 'Tier-1 and Tier-2 hubs', format: 'num', items: [...TIER_1_CITIES, ...TIER_2_CITIES].sort((a, b) => b.salesPerMin - a.salesPerMin).map((c) => ({ label: c.name, sub: c.tier, value: c.salesPerMin })) },
      { kind: 'area', title: 'Revenue share by city tier', subtitle: '% of monthly revenue', format: 'pct', labels: M, series: [
        { name: 'Tier-1', values: ramp(64.6, 58.4) }, { name: 'Tier-2', values: ramp(24.1, 27.9) }, { name: 'Tier-3', values: ramp(11.3, 13.7) },
      ] },
    ],
  },

  pincode_intelligence: {
    eyebrow: 'Bharat Darshan · PIN Code Intelligence',
    title: '19,000+ PIN Code Demand Intelligence',
    subtitle: 'Serviceability, penetration and white-space PIN codes where demand exists but distribution does not.',
    icon: icon(Hash),
    stats: [
      { label: 'Active PIN codes', value: 19284, delta: '+1,140 YoY', spark: sparkSeries('pin', 19284) },
      { label: 'Serviceable', value: 87.4, suffix: '%', delta: '+3.1 pts' },
      { label: 'White-space PINs', value: 2418, delta: 'Opportunity', good: false },
      { label: 'Avg delivery time', value: 2.1, suffix: ' days', delta: '-0.4 days' },
    ],
    panels: [
      { kind: 'bar', title: 'PIN codes by first digit (postal zone)', subtitle: 'Active PIN codes per zone', format: 'num', data: [
        { label: '1 · N', value: 2140 }, { label: '2 · N', value: 2910 }, { label: '3 · W', value: 2380 }, { label: '4 · W', value: 3120 },
        { label: '5 · S', value: 2760 }, { label: '6 · S', value: 2690 }, { label: '7 · E', value: 2010 }, { label: '8 · E', value: 1274 },
      ] },
      { kind: 'status', title: 'Top white-space clusters', subtitle: 'High search & e-com demand, no distributor within 25 km', rows: [
        { title: 'Nashik rural (422xxx)', detail: '184 PINs · est. ₹38 Cr annual demand', level: 'warning', meta: 'MH' },
        { title: 'Bundelkhand (284xxx)', detail: '126 PINs · est. ₹22 Cr annual demand', level: 'warning', meta: 'UP' },
        { title: 'Coastal Odisha (756xxx)', detail: '98 PINs · est. ₹17 Cr annual demand', level: 'info', meta: 'OD' },
      ] },
    ],
  },

  constituency_analytics: {
    eyebrow: 'Bharat Darshan · Constituency Analytics',
    title: '543 Lok Sabha Constituency Economics',
    subtitle: 'Consumption index and retail reach per parliamentary constituency.',
    icon: icon(Landmark),
    stats: [
      { label: 'Constituencies covered', value: 512, suffix: ' / 543', delta: '94%' },
      { label: 'Avg consumption index', value: 68.4, delta: '+4.2' },
      { label: 'Urban constituencies', value: 118, delta: '61% of revenue' },
      { label: 'Rural reach', value: 73.2, suffix: '%', delta: '+5.8 pts', spark: ramp(67.4, 73.2) },
    ],
    panels: [
      { kind: 'bar', title: 'Constituencies by consumption index', subtitle: 'Count of constituencies per index band', format: 'num', data: [
        { label: '<40', value: 38 }, { label: '40-50', value: 74 }, { label: '50-60', value: 112 }, { label: '60-70', value: 128 }, { label: '70-80', value: 96 }, { label: '80-90', value: 46 }, { label: '90+', value: 18 },
      ] },
      { kind: 'barlist', title: 'Top constituencies by revenue', format: 'cr', items: [
        { label: 'Mumbai South', sub: 'Maharashtra', value: 412 }, { label: 'New Delhi', sub: 'Delhi', value: 388 }, { label: 'Bangalore Central', sub: 'Karnataka', value: 341 },
        { label: 'Gandhinagar', sub: 'Gujarat', value: 296 }, { label: 'Hyderabad', sub: 'Telangana', value: 274 }, { label: 'Chennai South', sub: 'Tamil Nadu', value: 252 },
      ] },
    ],
  },

  gst_command_center: {
    eyebrow: 'Kar · GST Command Center',
    title: 'GST Command Center',
    subtitle: 'Output liability, input tax credit and filing status across CGST, SGST and IGST. GSTIN 27AAACS1234F1Z5.',
    icon: icon(Receipt),
    stats: [
      { label: 'Total GST liability', value: 3154, prefix: '₹', suffix: ' Cr', delta: '+11.8% YoY', spark: sparkSeries('gst', 3154) },
      { label: 'ITC claimed', value: 2980, prefix: '₹', suffix: ' Cr', delta: '98.6% matched', spark: sparkSeries('itc', 2980) },
      { label: 'Net cash payable', value: 174, prefix: '₹', suffix: ' Cr', delta: '-6.4%' },
      { label: 'Compliance score', value: 99.4, suffix: '/100', delta: 'GSTN rating A' },
    ],
    panels: [
      { kind: 'donut', title: 'Liability by tax head', subtitle: '₹ Crore, FY 2024-25', format: 'cr', data: [
        { name: 'CGST', value: 1156 }, { name: 'SGST', value: 1156 }, { name: 'IGST (inter-state)', value: 842 },
      ] },
      { kind: 'bar', title: 'Tax by GST slab', subtitle: '₹ Crore of tax collected per slab', format: 'cr', data: [
        { label: '5% FMCG', value: 21 }, { label: '12% Apparel', value: 42 }, { label: '18% Electronics', value: 117 }, { label: '28% Auto', value: 43 },
      ] },
      { kind: 'area', title: 'Monthly GST liability vs ITC', subtitle: '₹ Crore', format: 'cr', wide: true, labels: M, markers: { 6: 'Diwali' }, series: [
        { name: 'Liability', values: monthlyNational.map((v) => Math.round(v * 0.245)), area: true },
        { name: 'ITC', values: monthlyNational.map((v, i) => Math.round(v * 0.232 * (0.98 + (i % 2) * 0.02))) },
      ] },
      { kind: 'status', title: 'Return filing status', rows: [
        { title: 'GSTR-1 (outward supplies)', detail: 'Filed for March on 9 April', level: 'good', meta: 'Filed' },
        { title: 'GSTR-3B (summary return)', detail: 'Filed for March on 18 April', level: 'good', meta: 'Filed' },
        { title: 'GSTR-9 (annual return)', detail: 'Reconcile ₹1.4 Cr ITC mismatch against GSTR-2B first', level: 'warning', meta: 'Due in 18d' },
      ] },
    ],
  },

  itc_optimizer: {
    eyebrow: 'Kar · ITC Optimizer',
    title: 'Input Tax Credit Optimizer',
    subtitle: 'Match purchase invoices against GSTR-2B and chase suppliers whose filings block your credit.',
    icon: icon(Calculator),
    stats: [
      { label: 'ITC eligible', value: 3010, prefix: '₹', suffix: ' Cr' },
      { label: 'ITC claimed', value: 2980, prefix: '₹', suffix: ' Cr', delta: '99.0%' },
      { label: 'At risk (mismatch)', value: 18.4, prefix: '₹', suffix: ' Cr', delta: '214 invoices', good: false },
      { label: 'Recovered this quarter', value: 6.2, prefix: '₹', suffix: ' Cr', delta: '+₹2.1 Cr' },
    ],
    panels: [
      { kind: 'donut', title: 'Invoice match status vs GSTR-2B', subtitle: 'Count of purchase invoices', format: 'num', centerLabel: 'Invoices', data: [
        { name: 'Matched', value: 48210 }, { name: 'Partially matched', value: 1840 }, { name: 'Missing in 2B', value: 214 }, { name: 'Excess in 2B', value: 96 },
      ] },
      { kind: 'barlist', title: 'Suppliers blocking the most ITC', subtitle: '₹ Crore of credit pending their filings', format: 'cr', color: SERIES[5], items: [
        { label: 'Shree Packaging Pvt Ltd', sub: 'GSTR-1 not filed (2 months)', value: 4.8 }, { label: 'Deccan Logistics', sub: 'Invoice value mismatch', value: 3.6 },
        { label: 'Om Polymers', sub: 'Wrong GSTIN on invoice', value: 2.9 }, { label: 'Ganga Agro Inputs', sub: 'GSTR-1 not filed', value: 2.2 }, { label: 'Others (38)', value: 4.9 },
      ] },
    ],
  },

  compliance_calendar: {
    eyebrow: 'Kar · Compliance Calendar',
    title: 'Statutory Compliance Calendar',
    subtitle: 'GST, TDS, PF/ESI, advance tax and ROC deadlines in one place.',
    icon: icon(CalendarClock),
    stats: [
      { label: 'Filings this FY', value: 186, delta: '100% on time' },
      { label: 'Due in 30 days', value: 7, delta: '2 high priority', good: false },
      { label: 'Penalties paid', value: 0, prefix: '₹', delta: 'Zero' },
      { label: 'TDS deposited', value: 14.2, prefix: '₹', suffix: ' L', delta: 'This month' },
    ],
    panels: [
      { kind: 'status', title: 'Upcoming deadlines', wide: true, rows: [
        { title: 'TDS deposit — Section 194C/J', detail: 'Deposit tax deducted in the previous month', level: 'warning', meta: '7th' },
        { title: 'GSTR-1', detail: 'Outward supplies for the previous month', level: 'info', meta: '11th' },
        { title: 'PF & ESI contribution', detail: 'Employee provident fund and ESI payment', level: 'info', meta: '15th' },
        { title: 'Advance tax instalment', detail: '45% of estimated tax liability (Q2)', level: 'warning', meta: '15 Sep' },
        { title: 'GSTR-3B', detail: 'Summary return and tax payment', level: 'info', meta: '20th' },
        { title: 'ROC — AOC-4 & MGT-7', detail: 'Annual financial statements and return to the Registrar', level: 'critical', meta: '30 Oct' },
      ] },
      { kind: 'bar', title: 'Filings per month', subtitle: 'All statutory returns', format: 'num', data: M.map((m, i) => ({ label: m, value: [14, 14, 17, 15, 14, 18, 16, 14, 17, 15, 14, 22][i], highlight: i === 2 || i === 5 || i === 8 || i === 11 })), legend: ['Monthly returns', 'Quarter-end month'] },
    ],
  },

  distributor_network: {
    eyebrow: 'Vyapar · Distributor Network',
    title: 'Vyapar Setu — Distributor Network',
    subtitle: '524 distributors across 28 states and 8 UTs: sales contribution, credit utilisation and payment ageing.',
    icon: icon(Network),
    stats: [
      { label: 'Active distributors', value: 524, delta: '+38 YoY', spark: sparkSeries('dist', 524) },
      { label: 'Credit utilisation', value: 67.4, suffix: '%', delta: 'Healthy' },
      { label: 'Outstanding', value: 486, prefix: '₹', suffix: ' Cr', delta: '+4.1%', good: false },
      { label: 'Avg collection days', value: 34, suffix: ' days', delta: '-3 days', spark: ramp(39, 34) },
    ],
    panels: [
      { kind: 'bar', title: 'Outstanding by ageing bucket', subtitle: '₹ Crore receivable', format: 'cr', data: [
        { label: '0–15d', value: 182 }, { label: '16–30d', value: 141 }, { label: '31–45d', value: 88 }, { label: '46–60d', value: 47 }, { label: '60d+', value: 28, highlight: true },
      ], legend: ['Within terms', 'Overdue (60d+)'] },
      { kind: 'barlist', title: 'Top distributors', subtitle: 'FY revenue', format: 'cr', items: [
        { label: 'Surat Vyapar Hub', sub: 'Gujarat', value: 218 }, { label: 'Mumbai Retail Network', sub: 'Maharashtra', value: 204 }, { label: 'Delhi Premier Distributors', sub: 'Delhi', value: 176 },
        { label: 'Bengaluru Tech Distributors', sub: 'Karnataka', value: 151 }, { label: 'Chennai Southern Traders', sub: 'Tamil Nadu', value: 118 }, { label: 'Jaipur Heritage Wholesale', sub: 'Rajasthan', value: 92 },
      ] },
    ],
  },

  supply_chain: {
    eyebrow: 'Vyapar · Supply Chain',
    title: 'Supply Chain & Logistics Command',
    subtitle: 'On-time delivery, freight cost and lane performance from 14 warehouses.',
    icon: icon(Truck),
    stats: [
      { label: 'On-time delivery', value: 96.8, suffix: '%', delta: '+1.9 pts', spark: ramp(94.9, 96.8) },
      { label: 'Avg lead time', value: 1.8, suffix: ' days', delta: '-0.3 days' },
      { label: 'Freight cost / sales', value: 3.4, suffix: '%', delta: '-0.3 pts' },
      { label: 'Shipments today', value: 8412, delta: 'Live', spark: sparkSeries('ship', 8412) },
    ],
    panels: [
      { kind: 'area', title: 'On-time delivery by month', subtitle: '% of shipments delivered within SLA', format: 'pct', labels: M, markers: { 6: 'Diwali' }, series: [
        { name: 'OTD', values: [95.1, 95.4, 93.8, 92.9, 94.6, 96.1, 94.2, 96.4, 97.0, 97.3, 97.1, 96.8], area: true },
      ] },
      { kind: 'barlist', title: 'Lane performance', subtitle: 'Average transit days', format: 'num', color: SERIES[1], items: [
        { label: 'Bhiwandi → Delhi NCR', value: 2.4 }, { label: 'Bhiwandi → Bengaluru', value: 2.1 }, { label: 'Ahmedabad → Jaipur', value: 1.6 }, { label: 'Chennai → Kochi', value: 1.3 }, { label: 'Kolkata → Guwahati', value: 3.2 },
      ] },
    ],
  },

  inventory_panchayat: {
    eyebrow: 'Vyapar · Inventory Panchayat',
    title: 'Inventory Panchayat — ABC & FSN',
    subtitle: 'Stock health by value (ABC) and movement (fast / slow / non-moving).',
    icon: icon(Boxes),
    stats: [
      { label: 'Inventory value', value: 1184, prefix: '₹', suffix: ' Cr' },
      { label: 'Days of cover', value: 32, suffix: ' days', delta: 'Target 30', good: false },
      { label: 'Fill rate', value: 97.6, suffix: '%', delta: '+0.8 pts' },
      { label: 'Non-moving stock', value: 41, prefix: '₹', suffix: ' Cr', delta: '-₹9 Cr' },
    ],
    panels: [
      { kind: 'donut', title: 'Stock by movement (FSN)', subtitle: '₹ Crore of inventory', format: 'cr', data: [
        { name: 'Fast-moving', value: 852 }, { name: 'Slow-moving', value: 291 }, { name: 'Non-moving', value: 41 },
      ] },
      { kind: 'gauges', title: 'Warehouse health', gauges: [
        { value: 89, label: 'Health index' }, { value: 97.6, label: 'Fill rate', suffix: '%' }, { value: 72, label: 'SKUs in class A', suffix: '%' },
      ] },
    ],
  },

  customer_360: {
    eyebrow: 'Grahak · Customer 360',
    title: 'Customer 360 — Unified Grahak Profile',
    subtitle: '12.8 lakh active customers across 36 States/UTs, unified across retail, e-commerce and WhatsApp.',
    icon: icon(Users),
    stats: [
      { label: 'Active customers', value: 12.8, suffix: ' L', delta: '+22.1% YoY', spark: ramp(10.5, 12.8) },
      { label: 'Avg lifetime value', value: 24600, prefix: '₹', delta: '+8.4%' },
      { label: 'NPS', value: 61, prefix: '+', delta: 'Promoters 68%' },
      { label: 'Repeat rate', value: 46.8, suffix: '%', delta: '+3.2 pts' },
    ],
    panels: [
      { kind: 'donut', title: 'Customer segments', subtitle: 'Share of active base', format: 'pct', data: [
        { name: 'Tier-2 Aspirational', value: 38 }, { name: 'Rural Value', value: 27 }, { name: 'Metro Premium', value: 24 }, { name: 'B2B Kirana', value: 11 },
      ] },
      { kind: 'area', title: 'Active customers', subtitle: 'Lakh, by month', format: 'lakh', labels: M, markers: { 6: 'Diwali' }, series: [{ name: 'Active', values: [10.6, 10.8, 10.9, 11.0, 11.3, 11.6, 12.4, 12.3, 12.4, 12.5, 12.6, 12.8], area: true }] },
    ],
  },

  loyalty_yatra: {
    eyebrow: 'Grahak · Loyalty Yatra',
    title: 'Loyalty Yatra — Rewards Journey',
    subtitle: 'Membership tiers, points economy and the repeat-purchase lift from the loyalty programme.',
    icon: icon(Gift),
    stats: [
      { label: 'Members', value: 4.2, suffix: ' L', delta: '33% of base', spark: ramp(3.1, 4.2) },
      { label: 'Member repeat rate', value: 46.8, suffix: '%', delta: 'vs 21% non-members' },
      { label: 'Points redeemed', value: 18.4, prefix: '₹', suffix: ' Cr', delta: 'Diwali peak' },
      { label: 'Programme ROI', value: 3.6, suffix: 'x', delta: '+0.4x' },
    ],
    panels: [
      { kind: 'bar', title: 'Members by tier', subtitle: 'Thousands', format: 'num', data: [
        { label: 'Silver', value: 268 }, { label: 'Gold', value: 112 }, { label: 'Platinum', value: 34 }, { label: 'Diamond', value: 6 },
      ] },
      { kind: 'area', title: 'Points earned vs redeemed', subtitle: '₹ Crore of points value', format: 'cr', labels: M, series: [
        { name: 'Earned', values: [1.6, 1.7, 1.7, 1.8, 1.9, 2.0, 3.4, 2.6, 2.1, 2.0, 2.1, 2.6] },
        { name: 'Redeemed', values: [1.1, 1.2, 1.2, 1.2, 1.3, 1.5, 2.8, 2.0, 1.5, 1.4, 1.5, 1.7] },
      ] },
    ],
  },

  churn_raksha: {
    eyebrow: 'Grahak · Churn Raksha',
    title: 'Churn Raksha — Early Warning',
    subtitle: 'Customers drifting away, the revenue at stake and the win-back campaigns already queued.',
    icon: icon(ShieldAlert),
    stats: [
      { label: 'At-risk customers', value: 38420, delta: '90+ days inactive', good: false },
      { label: 'Predicted churn', value: 4.1, suffix: '%', delta: 'from 5.3%', spark: ramp(5.3, 4.1) },
      { label: 'Revenue at risk', value: 212, prefix: '₹', suffix: ' Cr', delta: 'Win-back queued', good: false },
      { label: 'Win-back success', value: 27.5, suffix: '%', delta: '+4.0 pts' },
    ],
    panels: [
      { kind: 'area', title: 'Monthly churn rate', subtitle: '% of active customers lost', format: 'pct', labels: M, series: [{ name: 'Churn', values: [5.4, 5.3, 5.5, 5.2, 4.9, 4.8, 3.9, 4.2, 4.4, 4.3, 4.2, 4.1], area: true }] },
      { kind: 'barlist', title: 'Top churn drivers', subtitle: 'Share of churned customers citing the reason', format: 'pct', color: SERIES[4], items: [
        { label: 'Stock-outs at local kirana', value: 31 }, { label: 'Better price on quick-commerce', value: 24 }, { label: 'Late delivery', value: 18 }, { label: 'Product quality', value: 11 }, { label: 'Other', value: 16 },
      ] },
    ],
  },

  upi_analytics: {
    eyebrow: 'Digital Bharat · UPI Analytics',
    title: 'UPI & Digital Payments',
    subtitle: 'Payment mix, daily UPI throughput and success rates across apps (NPCI data).',
    icon: icon(Smartphone),
    stats: [
      { label: 'UPI daily volume', value: 842, prefix: '₹', suffix: ' Cr', delta: '+42% YoY', spark: sparkSeries('upi', 842) },
      { label: 'Digital share of sales', value: 68, suffix: '%', delta: '+9 pts' },
      { label: 'Txn success rate', value: 99.2, suffix: '%', delta: '+0.3 pts' },
      { label: 'Avg ticket size', value: 1840, prefix: '₹', delta: '-4%' },
    ],
    panels: [
      { kind: 'donut', title: 'Payment mix', subtitle: '% of transaction value', format: 'pct', data: [
        { name: 'UPI', value: 68 }, { name: 'Cards', value: 12 }, { name: 'Net banking', value: 7 }, { name: 'Cash on delivery', value: 9 }, { name: 'BNPL & wallets', value: 4 },
      ] },
      { kind: 'barlist', title: 'UPI share by state', subtitle: 'Top 10 · click for details', format: 'pct', color: SERIES[1], states: true, items: stateItems('upiSharePct', 10) },
      { kind: 'area', title: 'UPI value by month', subtitle: '₹ Crore per day, monthly average', format: 'cr', wide: true, labels: M, markers: { 6: 'Diwali' }, series: [
        { name: 'This year', values: [612, 634, 651, 668, 690, 722, 905, 846, 812, 821, 830, 842], area: true },
        { name: 'Last year', values: [431, 446, 460, 471, 488, 512, 641, 602, 578, 583, 590, 593], dashed: true, color: 'rgba(255,255,255,0.45)' },
      ] },
    ],
  },

  ecommerce_dashboard: {
    eyebrow: 'Digital Bharat · E-Commerce',
    title: 'E-Commerce & D2C',
    subtitle: 'Marketplace and direct-to-consumer performance: traffic, conversion and order value.',
    icon: icon(ShoppingBag),
    stats: [
      { label: 'D2C conversion', value: 4.85, suffix: '%', decimals: 2, delta: '+0.6 pts', spark: ramp(4.2, 4.85) },
      { label: 'Avg order value', value: 2450, prefix: '₹', delta: '+7%' },
      { label: 'Online GMV', value: 1920, prefix: '₹', suffix: ' Cr', delta: '+38% YoY' },
      { label: 'Return rate', value: 6.1, suffix: '%', delta: '-1.2 pts' },
    ],
    panels: [
      { kind: 'bar', title: 'Checkout funnel', subtitle: 'Sessions (thousands) at each step, last 30 days', format: 'num', data: [
        { label: 'Visits', value: 4820 }, { label: 'Product view', value: 2610 }, { label: 'Add to cart', value: 742 }, { label: 'Checkout', value: 396 }, { label: 'Paid', value: 234 },
      ] },
      { kind: 'donut', title: 'GMV by channel', subtitle: '₹ Crore', format: 'cr', data: [
        { name: 'Amazon', value: 612 }, { name: 'Flipkart', value: 548 }, { name: 'Own D2C site', value: 384 }, { name: 'Quick-commerce', value: 296 }, { name: 'ONDC', value: 80 },
      ] },
    ],
  },

  social_commerce: {
    eyebrow: 'Digital Bharat · Social Commerce',
    title: 'Social & WhatsApp Commerce',
    subtitle: 'Orders captured on WhatsApp catalogues, Instagram shops and reseller networks.',
    icon: icon(MessageCircle),
    stats: [
      { label: 'WhatsApp orders / day', value: 14280, delta: '+64% YoY', spark: sparkSeries('wa', 14280) },
      { label: 'Repeat customers', value: 42, suffix: '%', delta: '+6 pts' },
      { label: 'Reseller network', value: 18600, delta: '+2,400' },
      { label: 'Avg response time', value: 3.2, suffix: ' min', delta: '-1.1 min' },
    ],
    panels: [
      { kind: 'area', title: 'Social orders per day', subtitle: 'Monthly average', format: 'num', labels: M, markers: { 6: 'Diwali' }, series: [
        { name: 'WhatsApp', values: [8200, 8600, 9100, 9400, 9900, 10800, 15600, 13200, 12600, 13100, 13700, 14280] },
        { name: 'Instagram', values: [2100, 2200, 2400, 2500, 2700, 2900, 4400, 3600, 3300, 3400, 3600, 3800] },
        { name: 'Resellers', values: [3100, 3200, 3300, 3400, 3600, 3800, 5200, 4400, 4200, 4300, 4500, 4700] },
      ] },
      { kind: 'barlist', title: 'Top WhatsApp languages', subtitle: 'Share of conversations', format: 'pct', color: SERIES[2], items: [
        { label: 'Hindi', value: 38 }, { label: 'English', value: 24 }, { label: 'Marathi', value: 11 }, { label: 'Tamil', value: 9 }, { label: 'Gujarati', value: 8 }, { label: 'Bengali', value: 6 },
      ] },
    ],
  },

  msme_health: {
    eyebrow: 'Udyam · MSME Health',
    title: 'MSME Health Scorecard',
    subtitle: 'Udyam-registered supplier base: credit quality, payment discipline and concentration risk.',
    icon: icon(Award),
    stats: [
      { label: 'Health score', value: 92, suffix: '/100', delta: 'AAA rating' },
      { label: 'MSME suppliers', value: 1342, delta: '+118' },
      { label: 'Paid within 45 days', value: 96.2, suffix: '%', delta: 'Sec 43B(h)' },
      { label: 'Supplier concentration', value: 18, suffix: '%', delta: 'Top 10 share' },
    ],
    panels: [
      { kind: 'gauges', title: 'Credit health', gauges: [
        { value: 92, label: 'Health score' }, { value: 96.2, label: 'On-time payments', suffix: '%' }, { value: 1.4, label: 'Debt / equity', suffix: 'x', max: 3 },
      ] },
      { kind: 'bar', title: 'Suppliers by Udyam category', subtitle: 'Count of registered suppliers', format: 'num', data: [
        { label: 'Micro', value: 812 }, { label: 'Small', value: 431 }, { label: 'Medium', value: 99 },
      ] },
    ],
  },

  loan_eligibility: {
    eyebrow: 'Udyam · Loan Eligibility',
    title: 'Mudra & CGTMSE Loan Eligibility',
    subtitle: 'Pre-approved credit lines for distributors and MSME partners based on GST and payment history.',
    icon: icon(BadgeIndianRupee),
    stats: [
      { label: 'Mudra limit (Tarun)', value: 10, prefix: '₹', suffix: ' L', delta: 'Pre-approved' },
      { label: 'Partners eligible', value: 318, delta: 'of 524 distributors' },
      { label: 'Credit unlocked', value: 142, prefix: '₹', suffix: ' Cr', delta: '+₹38 Cr' },
      { label: 'Avg interest rate', value: 9.2, suffix: '%', delta: '-0.4 pts' },
    ],
    panels: [
      { kind: 'barlist', title: 'Eligibility by scheme', subtitle: '₹ Crore available', format: 'cr', items: [
        { label: 'CGTMSE guarantee', value: 64 }, { label: 'Mudra Tarun', value: 38 }, { label: 'GST invoice financing', value: 26 }, { label: 'TReDS discounting', value: 14 },
      ] },
      { kind: 'donut', title: 'Eligible partners by credit score', subtitle: 'Count', format: 'num', data: [
        { name: '750+', value: 142 }, { name: '700–749', value: 104 }, { name: '650–699', value: 72 },
      ] },
    ],
  },

  govt_schemes: {
    eyebrow: 'Udyam · Sarkar Saathi',
    title: 'Government Incentives & Subsidies',
    subtitle: 'PLI, state industrial policy and export incentives — claimed, pending and still available.',
    icon: icon(Scale),
    stats: [
      { label: 'PLI claimed', value: 4.2, prefix: '₹', suffix: ' Cr', delta: 'Disbursed' },
      { label: 'Pending claims', value: 2.7, prefix: '₹', suffix: ' Cr', delta: '3 applications', good: false },
      { label: 'State subsidies', value: 6.8, prefix: '₹', suffix: ' Cr', delta: '+₹1.9 Cr' },
      { label: 'Schemes eligible', value: 11, delta: '4 not yet applied', good: false },
    ],
    panels: [
      { kind: 'barlist', title: 'Incentives by scheme', subtitle: '₹ Crore received this FY', format: 'cr', color: SERIES[3], items: [
        { label: 'PLI — Food processing', value: 4.2 }, { label: 'Maharashtra PSI 2019', value: 3.1 }, { label: 'Gujarat Industrial Policy', value: 2.4 }, { label: 'RoDTEP (exports)', value: 1.3 },
      ] },
      { kind: 'status', title: 'Open opportunities', rows: [
        { title: 'Telangana T-IDEA capital subsidy', detail: 'New Hyderabad plant qualifies for 15% capital subsidy', level: 'info', meta: 'Apply by 31 Dec' },
        { title: 'PLI claim — FY24 tranche', detail: 'Documentation pending from statutory auditor', level: 'warning', meta: '₹2.7 Cr' },
        { title: 'ZED certification', detail: 'Bronze certification unlocks collateral-free credit', level: 'good', meta: 'In progress' },
      ] },
    ],
  },

  ai_sahayak: {
    eyebrow: 'Buddhi AI · AI Sahayak',
    title: 'Ask Your Business Data',
    subtitle: 'Natural-language answers over sales, GST and state performance — in Hinglish or English.',
    icon: icon(Bot),
    stats: [
      { label: 'Questions answered', value: 12840, delta: 'This month' },
      { label: 'Avg answer time', value: 0.4, suffix: 's', delta: 'On-device' },
      { label: 'Data sources', value: 6, delta: 'Sales, GST, CRM…' },
      { label: 'Helpful rating', value: 94, suffix: '%', delta: '+3 pts' },
    ],
    panels: [
      { kind: 'custom', title: 'AI Sahayak', subtitle: 'Answers are computed from the SANKALP dataset', wide: true, node: <AiSahayakChat /> },
    ],
  },

  predictive_alerts: {
    eyebrow: 'Buddhi AI · Predictive Alerts',
    title: 'Predictive Alerts',
    subtitle: 'Forecast-driven early-warning signals across revenue, compliance, inventory and payments.',
    icon: icon(Siren),
    stats: [
      { label: 'Open alerts', value: 9, delta: '2 critical', good: false },
      { label: 'Forecast accuracy', value: 93.4, suffix: '%', delta: 'MAPE 6.6%' },
      { label: 'Revenue protected', value: 64, prefix: '₹', suffix: ' Cr', delta: 'This quarter' },
      { label: 'Avg lead time', value: 21, suffix: ' days', delta: 'Before impact' },
    ],
    panels: [
      { kind: 'status', title: 'Active alerts', wide: true, rows: [
        { title: 'West Bengal growth slowing', detail: 'Forecast Q1 growth 3.1% vs 4.2% trailing; distributor credit ageing up 12 days', level: 'critical', meta: 'Revenue' },
        { title: 'Diwali inventory gap — Electronics', detail: 'Forecast October demand exceeds Tier-2 warehouse stock by 14%', level: 'critical', meta: 'Inventory' },
        { title: 'GSTR-9 annual return pending', detail: '₹1.4 Cr ITC mismatch against GSTR-2B to resolve before filing', level: 'warning', meta: 'Compliance' },
        { title: 'Supplier payment risk', detail: '3 MSME suppliers approaching the 45-day payment limit', level: 'warning', meta: 'Payments' },
        { title: 'UPI share crossing 70% in Karnataka', detail: 'Shift COD incentives to UPI cashback', level: 'good', meta: 'Opportunity' },
      ] },
      { kind: 'area', title: 'Revenue forecast', subtitle: '₹ Crore · actuals vs model forecast', format: 'cr', wide: true, labels: M, markers: { 6: 'Diwali' }, series: [
        { name: 'Actual', values: monthlyNational, area: true },
        { name: 'Forecast', values: monthlyNational.map((v, i) => Math.round(v * (1 + Math.sin(i * 1.7) * 0.035))), dashed: true, color: SERIES[3] },
      ] },
    ],
  },

  auto_report_generator: {
    eyebrow: 'Buddhi AI · Auto Reports',
    title: 'Auto Report Generator',
    subtitle: 'Scheduled board packs and state reviews, delivered by email and WhatsApp.',
    icon: icon(FileText),
    stats: [
      { label: 'Scheduled reports', value: 14, delta: '3 daily' },
      { label: 'Delivered this month', value: 286, delta: '100% on time' },
      { label: 'Recipients', value: 48, delta: 'CXOs & regional heads' },
      { label: 'Hours saved / month', value: 120, delta: 'vs manual' },
    ],
    panels: [
      { kind: 'status', title: 'Schedules', rows: [
        { title: 'Daily CEO Brief', detail: 'Revenue, top 3 states, live alerts · WhatsApp + PDF', level: 'good', meta: '08:00 IST' },
        { title: 'Weekly State Review', detail: 'One page per region for 8 regional heads', level: 'good', meta: 'Mon 09:30' },
        { title: 'Monthly GST Pack', detail: 'GSTR-1/3B reconciliation for Finance & CA firm', level: 'info', meta: '15th' },
        { title: 'Quarterly Board Deck', detail: '10-slide boardroom presentation, auto-filled', level: 'info', meta: 'Quarter end' },
      ] },
      { kind: 'bar', title: 'Reports delivered per month', format: 'num', data: M.map((m, i) => ({ label: m, value: 220 + i * 6 + (i % 3) * 4 })) },
    ],
  },

  festival_calendar: {
    eyebrow: 'Tyohar · Festival Calendar',
    title: 'Festival Calendar & Demand Forecast',
    subtitle: 'Expected demand uplift around India’s major festivals, by month of the fiscal year.',
    icon: icon(Flame),
    stats: [
      { label: 'Diwali surge', value: 2.8, suffix: 'x', delta: 'vs normal week' },
      { label: 'Festival revenue share', value: 31, suffix: '%', delta: 'of annual' },
      { label: 'Next big festival', value: 18, suffix: ' days', delta: 'Navratri' },
      { label: 'Stock build needed', value: 214, prefix: '₹', suffix: ' Cr', delta: 'for Q3', good: false },
    ],
    panels: [
      { kind: 'bar', title: 'Demand index by month', subtitle: '100 = average month · festival months highlighted', format: 'num', legend: ['Regular month', 'Festival month'], wide: true, data: M.map((m, i) => ({
        label: m, value: [92, 94, 97, 95, 101, 106, 128, 112, 104, 98, 100, 115][i], highlight: [6, 7, 11, 4].includes(i),
      })) },
      { kind: 'status', title: 'Upcoming festivals', rows: [
        { title: 'Navratri & Durga Puja', detail: 'Gujarat, West Bengal · apparel and FMCG premium +62%', level: 'warning', meta: 'Oct' },
        { title: 'Diwali & Dhanteras', detail: 'Pan-India · electronics +140%, gifting packs +210%', level: 'critical', meta: 'Oct–Nov' },
        { title: 'Pongal & Makar Sankranti', detail: 'Tamil Nadu, Karnataka, Gujarat · staples +35%', level: 'info', meta: 'Jan' },
        { title: 'Holi', detail: 'North India · colours, sweets and beverages +48%', level: 'info', meta: 'Mar' },
      ] },
    ],
  },

  season_comparison: {
    eyebrow: 'Tyohar · Season Comparison',
    title: 'Season-over-Season Festival Revenue',
    subtitle: 'This festival season against last year, month by month.',
    icon: icon(CalendarRange),
    stats: [
      { label: 'Festival season revenue', value: 3980, prefix: '₹', suffix: ' Cr', delta: '+24.5% YoY' },
      { label: 'Holi growth', value: 24.5, suffix: '%', delta: 'YoY' },
      { label: 'Tier-2/3 contribution', value: 62, suffix: '%', delta: '+7 pts' },
      { label: 'New customers', value: 2.1, suffix: ' L', delta: 'in Oct–Nov' },
    ],
    panels: [
      { kind: 'area', title: 'Monthly revenue — this year vs last', subtitle: '₹ Crore', format: 'cr', wide: true, labels: M, markers: { 6: 'Diwali', 11: 'Holi' }, series: [
        { name: 'FY25', values: monthlyNational, area: true },
        { name: 'FY24', values: monthlyPrev, dashed: true, color: 'rgba(255,255,255,0.45)' },
      ] },
      { kind: 'barlist', title: 'Festival uplift by category', subtitle: '% above regular-month sales', format: 'pct', items: [
        { label: 'Gifting packs', value: 210 }, { label: 'Consumer electronics', value: 140 }, { label: 'Sweets & dry fruits', value: 96 }, { label: 'Apparel', value: 62 }, { label: 'Home décor', value: 48 },
      ] },
    ],
  },

  campaign_roi: {
    eyebrow: 'Tyohar · Campaign ROI',
    title: 'Festival Campaign ROAS',
    subtitle: 'Return on ad spend and cost per acquisition by channel for the festival campaign.',
    icon: icon(Megaphone),
    stats: [
      { label: 'Campaign ROAS', value: 4.8, suffix: 'x', delta: '+0.9x' },
      { label: 'Media spend', value: 12.5, prefix: '₹', suffix: ' Cr', delta: 'On budget' },
      { label: 'Attributed revenue', value: 60, prefix: '₹', suffix: ' Cr' },
      { label: 'Cost per acquisition', value: 186, prefix: '₹', delta: '-12%' },
    ],
    panels: [
      { kind: 'barlist', title: 'ROAS by channel', subtitle: 'Revenue per ₹1 spent', format: 'x', items: [
        { label: 'WhatsApp broadcasts', value: 9.4 }, { label: 'Google Search', value: 6.1 }, { label: 'Instagram Reels', value: 4.7 }, { label: 'YouTube', value: 3.2 }, { label: 'TV (regional)', value: 2.1 }, { label: 'Print', value: 1.2 },
      ] },
      { kind: 'donut', title: 'Media spend split', subtitle: '₹ Crore', format: 'cr', data: [
        { name: 'TV (regional)', value: 4.6 }, { name: 'Digital video', value: 3.1 }, { name: 'Search', value: 2.2 }, { name: 'Social', value: 1.8 }, { name: 'Print & OOH', value: 0.8 },
      ] },
    ],
  },
};
