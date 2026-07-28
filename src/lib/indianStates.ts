// ─────────────────────────────────────────────────────────────────────────────
// All 28 Indian States + 8 Union Territories — Full Enterprise Data
// ─────────────────────────────────────────────────────────────────────────────

export type GrowthBand = 'HIGH_GROWTH' | 'OPTIMAL' | 'MONITOR' | 'RECOVERY';

export interface StateData {
  code: string;
  name: string;
  nameHi: string;          // Hindi name
  gstCode: string;
  revenueCr: number;       // FY24-25 Revenue in Crores
  growthYoY: number;       // YoY growth %
  ebitdaMargin: number;    // Operating margin %
  gstFilingRate: number;   // GST compliance %
  activeRetailers: number;
  upiSharePct: number;     // UPI payment mix %
  topCity: string;
  topProduct: string;
  growthBand: GrowthBand;
  extrusionH: number;      // 3D tower height (0.2 – 2.5)
  colorHex: number;        // THREE.js hex color
  lat: number;             // Centroid latitude
  lng: number;             // Centroid longitude
  isUT: boolean;
}

export const ALL_INDIA_STATES: StateData[] = [
  // ── TOP-TIER STATES ──────────────────────────────────────────────────────────
  {
    code: 'MH', name: 'Maharashtra',   nameHi: 'महाराष्ट्र', gstCode: '27',
    revenueCr: 3247.8, growthYoY: 18.2, ebitdaMargin: 29.4, gstFilingRate: 97.2,
    activeRetailers: 42800, upiSharePct: 74, topCity: 'Mumbai', topProduct: 'FMCG Premium',
    growthBand: 'HIGH_GROWTH', extrusionH: 2.5, colorHex: 0x00C87A, lat: 19.7, lng: 75.7, isUT: false,
  },
  {
    code: 'GJ', name: 'Gujarat',       nameHi: 'ગુજરાત',     gstCode: '24',
    revenueCr: 2841.2, growthYoY: 15.4, ebitdaMargin: 31.2, gstFilingRate: 96.8,
    activeRetailers: 38400, upiSharePct: 71, topCity: 'Ahmedabad', topProduct: 'Pharma & Textile',
    growthBand: 'HIGH_GROWTH', extrusionH: 2.2, colorHex: 0x00C87A, lat: 22.3, lng: 71.2, isUT: false,
  },
  {
    code: 'DL', name: 'Delhi NCR',     nameHi: 'दिल्ली NCR', gstCode: '07',
    revenueCr: 1947.5, growthYoY: 12.8, ebitdaMargin: 26.1, gstFilingRate: 98.4,
    activeRetailers: 31200, upiSharePct: 82, topCity: 'New Delhi', topProduct: 'Electronics & Apparel',
    growthBand: 'OPTIMAL', extrusionH: 1.9, colorHex: 0x3B82F6, lat: 28.7, lng: 77.1, isUT: true,
  },
  {
    code: 'KA', name: 'Karnataka',     nameHi: 'कर्नाटक',    gstCode: '29',
    revenueCr: 1542.1, growthYoY: 22.4, ebitdaMargin: 27.8, gstFilingRate: 95.1,
    activeRetailers: 24100, upiSharePct: 78, topCity: 'Bengaluru', topProduct: 'Tech & Consumer Goods',
    growthBand: 'HIGH_GROWTH', extrusionH: 1.7, colorHex: 0x00C87A, lat: 15.3, lng: 75.7, isUT: false,
  },
  {
    code: 'TN', name: 'Tamil Nadu',    nameHi: 'तमिलनाडु',   gstCode: '33',
    revenueCr: 1284.0, growthYoY: 9.8, ebitdaMargin: 24.3, gstFilingRate: 94.7,
    activeRetailers: 21800, upiSharePct: 69, topCity: 'Chennai', topProduct: 'Auto Components',
    growthBand: 'OPTIMAL', extrusionH: 1.5, colorHex: 0x3B82F6, lat: 11.1, lng: 78.7, isUT: false,
  },
  {
    code: 'TS', name: 'Telangana',     nameHi: 'तेलंगाना',   gstCode: '36',
    revenueCr: 1045.2, growthYoY: 24.1, ebitdaMargin: 26.9, gstFilingRate: 93.2,
    activeRetailers: 18200, upiSharePct: 76, topCity: 'Hyderabad', topProduct: 'IT Services & FMCG',
    growthBand: 'HIGH_GROWTH', extrusionH: 1.4, colorHex: 0x00C87A, lat: 18.1, lng: 79.0, isUT: false,
  },
  // ── MID-TIER STATES ──────────────────────────────────────────────────────────
  {
    code: 'UP', name: 'Uttar Pradesh', nameHi: 'उत्तर प्रदेश', gstCode: '09',
    revenueCr: 942.8, growthYoY: 14.2, ebitdaMargin: 21.4, gstFilingRate: 88.3,
    activeRetailers: 32100, upiSharePct: 61, topCity: 'Lucknow', topProduct: 'Food & Agriculture',
    growthBand: 'OPTIMAL', extrusionH: 1.3, colorHex: 0x3B82F6, lat: 26.8, lng: 80.9, isUT: false,
  },
  {
    code: 'RJ', name: 'Rajasthan',     nameHi: 'राजस्थान',   gstCode: '08',
    revenueCr: 784.5, growthYoY: 11.6, ebitdaMargin: 22.8, gstFilingRate: 87.4,
    activeRetailers: 18900, upiSharePct: 58, topCity: 'Jaipur', topProduct: 'Handicrafts & Mining',
    growthBand: 'OPTIMAL', extrusionH: 1.2, colorHex: 0x3B82F6, lat: 27.0, lng: 74.2, isUT: false,
  },
  {
    code: 'AP', name: 'Andhra Pradesh',nameHi: 'आंध्र प्रदेश',gstCode: '28',
    revenueCr: 742.3, growthYoY: 16.7, ebitdaMargin: 23.1, gstFilingRate: 91.2,
    activeRetailers: 16400, upiSharePct: 72, topCity: 'Visakhapatnam', topProduct: 'Aqua & Agri',
    growthBand: 'HIGH_GROWTH', extrusionH: 1.1, colorHex: 0x00C87A, lat: 15.9, lng: 79.7, isUT: false,
  },
  {
    code: 'MP', name: 'Madhya Pradesh',nameHi: 'मध्य प्रदेश', gstCode: '23',
    revenueCr: 691.4, growthYoY: 13.4, ebitdaMargin: 20.6, gstFilingRate: 86.9,
    activeRetailers: 17800, upiSharePct: 55, topCity: 'Indore', topProduct: 'Soybean & Wheat',
    growthBand: 'OPTIMAL', extrusionH: 1.0, colorHex: 0x3B82F6, lat: 22.9, lng: 78.7, isUT: false,
  },
  {
    code: 'WB', name: 'West Bengal',   nameHi: 'पश्चिम बंगाल',gstCode: '19',
    revenueCr: 648.5, growthYoY: 4.2,  ebitdaMargin: 18.2, gstFilingRate: 84.6,
    activeRetailers: 22400, upiSharePct: 63, topCity: 'Kolkata', topProduct: 'Jute & Readymade Garments',
    growthBand: 'MONITOR', extrusionH: 0.9, colorHex: 0xF59E0B, lat: 22.5, lng: 87.9, isUT: false,
  },
  {
    code: 'HR', name: 'Haryana',       nameHi: 'हरियाणा',    gstCode: '06',
    revenueCr: 612.0, growthYoY: 10.8, ebitdaMargin: 24.7, gstFilingRate: 92.1,
    activeRetailers: 14200, upiSharePct: 68, topCity: 'Gurugram', topProduct: 'Automobiles & Textiles',
    growthBand: 'OPTIMAL', extrusionH: 0.9, colorHex: 0x3B82F6, lat: 29.1, lng: 76.1, isUT: false,
  },
  {
    code: 'PB', name: 'Punjab',        nameHi: 'पंजाब',      gstCode: '03',
    revenueCr: 524.3, growthYoY: 8.4,  ebitdaMargin: 22.1, gstFilingRate: 91.8,
    activeRetailers: 12800, upiSharePct: 66, topCity: 'Ludhiana', topProduct: 'Agri & Hosiery',
    growthBand: 'OPTIMAL', extrusionH: 0.85, colorHex: 0x3B82F6, lat: 31.1, lng: 75.3, isUT: false,
  },
  {
    code: 'KL', name: 'Kerala',        nameHi: 'केरल',       gstCode: '32',
    revenueCr: 487.2, growthYoY: 7.6,  ebitdaMargin: 21.4, gstFilingRate: 96.3,
    activeRetailers: 14100, upiSharePct: 79, topCity: 'Kochi', topProduct: 'Spices & Tourism',
    growthBand: 'OPTIMAL', extrusionH: 0.8, colorHex: 0x3B82F6, lat: 10.5, lng: 76.3, isUT: false,
  },
  {
    code: 'GK', name: 'Jharkhand',     nameHi: 'झारखंड',    gstCode: '20',
    revenueCr: 342.6, growthYoY: 6.8,  ebitdaMargin: 17.9, gstFilingRate: 81.4,
    activeRetailers: 8900, upiSharePct: 49, topCity: 'Ranchi', topProduct: 'Steel & Mining',
    growthBand: 'MONITOR', extrusionH: 0.65, colorHex: 0xF59E0B, lat: 23.6, lng: 85.3, isUT: false,
  },
  {
    code: 'OD', name: 'Odisha',        nameHi: 'ओडिशा',     gstCode: '21',
    revenueCr: 318.9, growthYoY: 12.1, ebitdaMargin: 19.2, gstFilingRate: 83.7,
    activeRetailers: 9200, upiSharePct: 54, topCity: 'Bhubaneswar', topProduct: 'Iron Ore & Fisheries',
    growthBand: 'OPTIMAL', extrusionH: 0.62, colorHex: 0x3B82F6, lat: 20.9, lng: 84.5, isUT: false,
  },
  {
    code: 'CG', name: 'Chhattisgarh', nameHi: 'छत्तीसगढ़',  gstCode: '22',
    revenueCr: 284.1, growthYoY: 9.3,  ebitdaMargin: 18.6, gstFilingRate: 80.2,
    activeRetailers: 8100, upiSharePct: 47, topCity: 'Raipur', topProduct: 'Steel & Power',
    growthBand: 'MONITOR', extrusionH: 0.58, colorHex: 0xF59E0B, lat: 21.3, lng: 81.6, isUT: false,
  },
  {
    code: 'AS', name: 'Assam',         nameHi: 'असम',        gstCode: '18',
    revenueCr: 241.8, growthYoY: 14.7, ebitdaMargin: 18.1, gstFilingRate: 82.4,
    activeRetailers: 9800, upiSharePct: 52, topCity: 'Guwahati', topProduct: 'Tea & Oil',
    growthBand: 'OPTIMAL', extrusionH: 0.55, colorHex: 0x3B82F6, lat: 26.2, lng: 92.9, isUT: false,
  },
  {
    code: 'UK', name: 'Uttarakhand',   nameHi: 'उत्तराखंड',  gstCode: '05',
    revenueCr: 218.4, growthYoY: 11.2, ebitdaMargin: 22.3, gstFilingRate: 88.9,
    activeRetailers: 6200, upiSharePct: 61, topCity: 'Dehradun', topProduct: 'Tourism & Pharma',
    growthBand: 'OPTIMAL', extrusionH: 0.5, colorHex: 0x3B82F6, lat: 30.1, lng: 79.1, isUT: false,
  },
  {
    code: 'HP', name: 'Himachal Pradesh',nameHi: 'हिमाचल प्रदेश',gstCode: '02',
    revenueCr: 184.2, growthYoY: 8.1,  ebitdaMargin: 20.7, gstFilingRate: 89.4,
    activeRetailers: 4800, upiSharePct: 57, topCity: 'Shimla', topProduct: 'Apples & Horticulture',
    growthBand: 'OPTIMAL', extrusionH: 0.45, colorHex: 0x3B82F6, lat: 31.5, lng: 77.2, isUT: false,
  },
  {
    code: 'BH', name: 'Bihar',         nameHi: 'बिहार',      gstCode: '10',
    revenueCr: 312.6, growthYoY: 5.8,  ebitdaMargin: 16.4, gstFilingRate: 76.8,
    activeRetailers: 21400, upiSharePct: 44, topCity: 'Patna', topProduct: 'Agriculture & Labour',
    growthBand: 'MONITOR', extrusionH: 0.6, colorHex: 0xF59E0B, lat: 25.1, lng: 85.3, isUT: false,
  },
  {
    code: 'GA', name: 'Goa',           nameHi: 'गोवा',       gstCode: '30',
    revenueCr: 142.8, growthYoY: 17.2, ebitdaMargin: 28.4, gstFilingRate: 97.8,
    activeRetailers: 3100, upiSharePct: 81, topCity: 'Panaji', topProduct: 'Tourism & Cashew',
    growthBand: 'HIGH_GROWTH', extrusionH: 0.4, colorHex: 0x00C87A, lat: 15.3, lng: 74.1, isUT: false,
  },
  {
    code: 'MN', name: 'Manipur',       nameHi: 'मणिपुर',    gstCode: '14',
    revenueCr: 48.4,  growthYoY: 7.1,  ebitdaMargin: 15.2, gstFilingRate: 74.1,
    activeRetailers: 2100, upiSharePct: 38, topCity: 'Imphal', topProduct: 'Handloom & Bamboo',
    growthBand: 'MONITOR', extrusionH: 0.28, colorHex: 0xF59E0B, lat: 24.6, lng: 93.9, isUT: false,
  },
  {
    code: 'ML', name: 'Meghalaya',     nameHi: 'मेघालय',    gstCode: '17',
    revenueCr: 42.1,  growthYoY: 8.9,  ebitdaMargin: 16.1, gstFilingRate: 75.2,
    activeRetailers: 1800, upiSharePct: 42, topCity: 'Shillong', topProduct: 'Coal & Pineapple',
    growthBand: 'MONITOR', extrusionH: 0.26, colorHex: 0xF59E0B, lat: 25.5, lng: 91.4, isUT: false,
  },
  {
    code: 'TR', name: 'Tripura',       nameHi: 'त्रिपुरा',  gstCode: '16',
    revenueCr: 38.6,  growthYoY: 6.4,  ebitdaMargin: 14.8, gstFilingRate: 73.6,
    activeRetailers: 2200, upiSharePct: 39, topCity: 'Agartala', topProduct: 'Natural Gas & Rubber',
    growthBand: 'RECOVERY', extrusionH: 0.25, colorHex: 0xEF4444, lat: 23.9, lng: 91.5, isUT: false,
  },
  {
    code: 'NL', name: 'Nagaland',      nameHi: 'नागालैंड',  gstCode: '13',
    revenueCr: 28.3,  growthYoY: 5.2,  ebitdaMargin: 13.4, gstFilingRate: 71.2,
    activeRetailers: 1400, upiSharePct: 33, topCity: 'Kohima', topProduct: 'Handloom & Agriculture',
    growthBand: 'RECOVERY', extrusionH: 0.22, colorHex: 0xEF4444, lat: 26.2, lng: 94.4, isUT: false,
  },
  {
    code: 'MZ', name: 'Mizoram',       nameHi: 'मिज़ोरम',   gstCode: '15',
    revenueCr: 24.7,  growthYoY: 6.9,  ebitdaMargin: 14.1, gstFilingRate: 72.4,
    activeRetailers: 1200, upiSharePct: 36, topCity: 'Aizawl', topProduct: 'Bamboo & Horticultural',
    growthBand: 'RECOVERY', extrusionH: 0.21, colorHex: 0xEF4444, lat: 23.2, lng: 92.9, isUT: false,
  },
  {
    code: 'AR', name: 'Arunachal Pradesh',nameHi: 'अरुणाचल प्रदेश',gstCode: '12',
    revenueCr: 22.1,  growthYoY: 10.4, ebitdaMargin: 15.8, gstFilingRate: 70.1,
    activeRetailers: 1100, upiSharePct: 31, topCity: 'Itanagar', topProduct: 'Hydro Power & Timber',
    growthBand: 'RECOVERY', extrusionH: 0.2, colorHex: 0xEF4444, lat: 28.2, lng: 94.7, isUT: false,
  },
  {
    code: 'SK', name: 'Sikkim',        nameHi: 'सिक्किम',  gstCode: '11',
    revenueCr: 18.4,  growthYoY: 12.8, ebitdaMargin: 17.4, gstFilingRate: 78.4,
    activeRetailers: 820, upiSharePct: 45, topCity: 'Gangtok', topProduct: 'Tourism & Cardamom',
    growthBand: 'RECOVERY', extrusionH: 0.2, colorHex: 0xF59E0B, lat: 27.3, lng: 88.6, isUT: false,
  },
  // ── UNION TERRITORIES ────────────────────────────────────────────────────────
  {
    code: 'JK', name: 'J&K',           nameHi: 'जम्मू-कश्मीर',gstCode: '01',
    revenueCr: 164.8, growthYoY: 13.6, ebitdaMargin: 19.4, gstFilingRate: 85.1,
    activeRetailers: 5200, upiSharePct: 54, topCity: 'Srinagar', topProduct: 'Tourism & Handicrafts',
    growthBand: 'OPTIMAL', extrusionH: 0.42, colorHex: 0x8B5CF6, lat: 34.1, lng: 74.8, isUT: true,
  },
  {
    code: 'LA', name: 'Ladakh',        nameHi: 'लद्दाख',    gstCode: '38',
    revenueCr: 28.2,  growthYoY: 18.4, ebitdaMargin: 22.1, gstFilingRate: 79.2,
    activeRetailers: 680, upiSharePct: 41, topCity: 'Leh', topProduct: 'Tourism & Pashmina',
    growthBand: 'HIGH_GROWTH', extrusionH: 0.24, colorHex: 0x8B5CF6, lat: 34.2, lng: 77.6, isUT: true,
  },
  {
    code: 'PY', name: 'Puducherry',    nameHi: 'पुदुच्चेरी', gstCode: '34',
    revenueCr: 82.4,  growthYoY: 9.2,  ebitdaMargin: 21.8, gstFilingRate: 94.2,
    activeRetailers: 2100, upiSharePct: 73, topCity: 'Puducherry', topProduct: 'Tourism & Garments',
    growthBand: 'OPTIMAL', extrusionH: 0.33, colorHex: 0x8B5CF6, lat: 11.9, lng: 79.8, isUT: true,
  },
  {
    code: 'CH', name: 'Chandigarh',    nameHi: 'चंडीगढ़',   gstCode: '04',
    revenueCr: 124.6, growthYoY: 10.4, ebitdaMargin: 24.3, gstFilingRate: 96.1,
    activeRetailers: 3800, upiSharePct: 78, topCity: 'Chandigarh', topProduct: 'IT Services & Retail',
    growthBand: 'OPTIMAL', extrusionH: 0.38, colorHex: 0x8B5CF6, lat: 30.7, lng: 76.8, isUT: true,
  },
  {
    code: 'DN', name: 'D&NH & DD',     nameHi: 'दादरा-दमन',  gstCode: '26',
    revenueCr: 98.2,  growthYoY: 11.8, ebitdaMargin: 23.2, gstFilingRate: 88.4,
    activeRetailers: 2400, upiSharePct: 64, topCity: 'Silvassa', topProduct: 'Industrial & Plastics',
    growthBand: 'OPTIMAL', extrusionH: 0.35, colorHex: 0x8B5CF6, lat: 20.3, lng: 73.0, isUT: true,
  },
  {
    code: 'AN', name: 'Andaman & Nicobar', nameHi: 'अंडमान-निकोबार', gstCode: '35',
    revenueCr: 24.8,  growthYoY: 9.8,  ebitdaMargin: 18.6, gstFilingRate: 81.2,
    activeRetailers: 740, upiSharePct: 48, topCity: 'Port Blair', topProduct: 'Tourism & Fisheries',
    growthBand: 'RECOVERY', extrusionH: 0.22, colorHex: 0x8B5CF6, lat: 11.7, lng: 92.6, isUT: true,
  },
  {
    code: 'LK', name: 'Lakshadweep',   nameHi: 'लक्षद्वीप',  gstCode: '31',
    revenueCr: 4.2,   growthYoY: 14.2, ebitdaMargin: 19.1, gstFilingRate: 79.8,
    activeRetailers: 120, upiSharePct: 42, topCity: 'Kavaratti', topProduct: 'Coconut & Fisheries',
    growthBand: 'RECOVERY', extrusionH: 0.2, colorHex: 0x8B5CF6, lat: 10.6, lng: 72.6, isUT: true,
  },
];

// Tier-1 cities with live telemetry (lat/lng on globe projection)
export interface CityNode {
  name: string;
  tier: 'Tier-1' | 'Tier-2' | 'Tier-3';
  lat: number;
  lng: number;
  salesPerMin: number;
  stateCode: string;
}

export const TIER_1_CITIES: CityNode[] = [
  { name: 'Mumbai',       tier: 'Tier-1', lat: 19.076,  lng: 72.877, salesPerMin: 142, stateCode: 'MH' },
  { name: 'Delhi',        tier: 'Tier-1', lat: 28.614,  lng: 77.209, salesPerMin: 128, stateCode: 'DL' },
  { name: 'Bengaluru',    tier: 'Tier-1', lat: 12.972,  lng: 77.594, salesPerMin: 108, stateCode: 'KA' },
  { name: 'Hyderabad',    tier: 'Tier-1', lat: 17.385,  lng: 78.487, salesPerMin: 94,  stateCode: 'TS' },
  { name: 'Chennai',      tier: 'Tier-1', lat: 13.083,  lng: 80.271, salesPerMin: 86,  stateCode: 'TN' },
  { name: 'Kolkata',      tier: 'Tier-1', lat: 22.573,  lng: 88.364, salesPerMin: 72,  stateCode: 'WB' },
  { name: 'Ahmedabad',    tier: 'Tier-1', lat: 23.023,  lng: 72.571, salesPerMin: 98,  stateCode: 'GJ' },
  { name: 'Pune',         tier: 'Tier-1', lat: 18.520,  lng: 73.857, salesPerMin: 84,  stateCode: 'MH' },
];

export const TIER_2_CITIES: CityNode[] = [
  { name: 'Jaipur',       tier: 'Tier-2', lat: 26.912,  lng: 75.787, salesPerMin: 52, stateCode: 'RJ' },
  { name: 'Lucknow',      tier: 'Tier-2', lat: 26.847,  lng: 80.947, salesPerMin: 48, stateCode: 'UP' },
  { name: 'Surat',        tier: 'Tier-2', lat: 21.170,  lng: 72.831, salesPerMin: 61, stateCode: 'GJ' },
  { name: 'Indore',       tier: 'Tier-2', lat: 22.719,  lng: 75.857, salesPerMin: 44, stateCode: 'MP' },
  { name: 'Coimbatore',   tier: 'Tier-2', lat: 11.017,  lng: 76.956, salesPerMin: 39, stateCode: 'TN' },
  { name: 'Kochi',        tier: 'Tier-2', lat: 10.850,  lng: 76.271, salesPerMin: 42, stateCode: 'KL' },
];

// Growth band → CSS/UI color mappings
export const GROWTH_COLORS: Record<GrowthBand, { text: string; bg: string; border: string; hex: number }> = {
  HIGH_GROWTH: { text: '#00C87A', bg: 'rgba(0,200,122,0.12)',   border: 'rgba(0,200,122,0.25)',   hex: 0x00C87A },
  OPTIMAL:     { text: '#3B82F6', bg: 'rgba(59,130,246,0.12)',  border: 'rgba(59,130,246,0.25)',  hex: 0x3B82F6 },
  MONITOR:     { text: '#F59E0B', bg: 'rgba(245,158,11,0.12)',  border: 'rgba(245,158,11,0.25)',  hex: 0xF59E0B },
  RECOVERY:    { text: '#EF4444', bg: 'rgba(239,68,68,0.12)',   border: 'rgba(239,68,68,0.25)',   hex: 0xEF4444 },
};
