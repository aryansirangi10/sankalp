export type Mode31Id =
  | 'sankalp_brief'
  | 'boardroom_presentation'
  | 'investor_relations'
  | 'sankalp_vision_3d'
  | 'dhyan_mode'
  | 'yugantar_time_travel'
  | 'state_explorer'
  | 'city_analytics'
  | 'pincode_intelligence'
  | 'constituency_analytics'
  | 'gst_command_center'
  | 'itc_optimizer'
  | 'compliance_calendar'
  | 'distributor_network'
  | 'supply_chain'
  | 'inventory_panchayat'
  | 'customer_360'
  | 'loyalty_yatra'
  | 'churn_raksha'
  | 'upi_analytics'
  | 'ecommerce_dashboard'
  | 'social_commerce'
  | 'msme_health'
  | 'loan_eligibility'
  | 'govt_schemes'
  | 'ai_sahayak'
  | 'predictive_alerts'
  | 'auto_report_generator'
  | 'festival_calendar'
  | 'season_comparison'
  | 'campaign_roi';

export type IndianLanguage = 'EN' | 'HI' | 'GU' | 'MR' | 'BN' | 'TA';

export interface ModeCategory {
  id: string;
  modes: { id: Mode31Id; labelKey: string }[];
}

export const SANKALP_31_CATEGORIES: ModeCategory[] = [
  {
    id: 'executive',
    modes: [
      { id: 'sankalp_brief', labelKey: 'brief' },
      { id: 'boardroom_presentation', labelKey: 'boardroom' },
      { id: 'investor_relations', labelKey: 'investor' },
    ],
  },
  {
    id: 'spatial_3d',
    modes: [
      { id: 'sankalp_vision_3d', labelKey: 'vision3d' },
      { id: 'dhyan_mode', labelKey: 'dhyan' },
      { id: 'yugantar_time_travel', labelKey: 'yugantar' },
    ],
  },
  {
    id: 'bharat_darshan',
    modes: [
      { id: 'state_explorer', labelKey: 'stateExplorer' },
      { id: 'city_analytics', labelKey: 'cityAnalytics' },
      { id: 'pincode_intelligence', labelKey: 'pincode' },
      { id: 'constituency_analytics', labelKey: 'constituency' },
    ],
  },
  {
    id: 'kar_taxation',
    modes: [
      { id: 'gst_command_center', labelKey: 'gstCenter' },
      { id: 'itc_optimizer', labelKey: 'itcOptimizer' },
      { id: 'compliance_calendar', labelKey: 'compliance' },
    ],
  },
  {
    id: 'vyapar_network',
    modes: [
      { id: 'distributor_network', labelKey: 'distributorNetwork' },
      { id: 'supply_chain', labelKey: 'supplyChain' },
      { id: 'inventory_panchayat', labelKey: 'inventory' },
    ],
  },
  {
    id: 'digital_bharat',
    modes: [
      { id: 'upi_analytics', labelKey: 'upi' },
      { id: 'ecommerce_dashboard', labelKey: 'ecommerce' },
      { id: 'social_commerce', labelKey: 'socialCommerce' },
    ],
  },
  {
    id: 'udyam_msme',
    modes: [
      { id: 'msme_health', labelKey: 'msmeHealth' },
      { id: 'loan_eligibility', labelKey: 'loanEligibility' },
      { id: 'govt_schemes', labelKey: 'govtSchemes' },
    ],
  },
  {
    id: 'tyohar_festival',
    modes: [
      { id: 'festival_calendar', labelKey: 'festivalCalendar' },
      { id: 'season_comparison', labelKey: 'seasonComparison' },
      { id: 'campaign_roi', labelKey: 'campaignRoi' },
    ],
  },
];
