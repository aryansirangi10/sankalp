import { Router, Request, Response } from 'express';

const router = Router();

/**
 * GET /api/regional/states
 * Returns state-wise sales performance in Lakhs and Crores
 */
router.get('/states', (req: Request, res: Response) => {
  res.json({
    states: [
      { code: 'MH', name: 'Maharashtra', revenueCrores: 3247.8, growth: 18.2, status: 'HIGH GROWTH', topCity: 'Mumbai' },
      { code: 'GJ', name: 'Gujarat', revenueCrores: 2841.2, growth: 15.4, status: 'HIGH GROWTH', topCity: 'Ahmedabad' },
      { code: 'DL', name: 'Delhi NCR', revenueCrores: 1947.5, growth: 12.8, status: 'OPTIMAL', topCity: 'New Delhi' },
      { code: 'KA', name: 'Karnataka', revenueCrores: 1542.1, growth: 22.4, status: 'HIGH GROWTH', topCity: 'Bengaluru' },
      { code: 'TN', name: 'Tamil Nadu', revenueCrores: 1284.0, growth: 9.8, status: 'OPTIMAL', topCity: 'Chennai' },
      { code: 'TS', name: 'Telangana', revenueCrores: 1045.2, growth: 24.1, status: 'HIGH GROWTH', topCity: 'Hyderabad' },
      { code: 'UP', name: 'Uttar Pradesh', revenueCrores: 942.8, growth: 14.2, status: 'OPTIMAL', topCity: 'Lucknow' },
      { code: 'WB', name: 'West Bengal', revenueCrores: 648.5, growth: 8.5, status: 'MONITOR', topCity: 'Kolkata' },
    ],
  });
});

export default router;
