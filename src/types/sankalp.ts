export type SankalpMode = 'brief' | 'vision_3d' | 'bharat_darshan';

export type IndianLanguage = 'EN' | 'HI' | 'GU' | 'MR' | 'BN' | 'TA';

export type FestivalSeason = 'Diwali' | 'Holi' | 'Eid' | 'Pongal' | 'Regular';

export interface StatePerformance {
  code: string;
  name: string;
  gstCode: string;
  revenueCrores: number;
  growth: number;
  status: 'HIGH GROWTH' | 'OPTIMAL' | 'MONITOR' | 'CRITICAL';
  topCity: string;
  extrusionHeight: number;
  colorHex: string;
}

export interface CityNode {
  name: string;
  tier: 'Tier-1' | 'Tier-2' | 'Tier-3';
  lat: number;
  lng: number;
  salesPerMin: number;
}
