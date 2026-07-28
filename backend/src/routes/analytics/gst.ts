import { Router, Request, Response } from 'express';

const router = Router();

/**
 * GET /api/gst/summary
 * Returns Kar Analytics GST compliance breakdown
 */
router.get('/summary', (req: Request, res: Response) => {
  res.json({
    totalGstLiability: 224.15, // in ₹ Crores
    cgstAmount: 56.04,
    sgstAmount: 56.04,
    igstAmount: 112.07,
    itcClaimed: 184.20, // Input Tax Credit
    netPayable: 39.95,
    slabs: [
      { slab: '5%', taxable: 420.0, tax: 21.0 },
      { slab: '12%', taxable: 350.0, tax: 42.0 },
      { slab: '18%', taxable: 650.0, tax: 117.0 },
      { slab: '28%', taxable: 155.0, tax: 43.4 },
    ],
    filingStatus: {
      gstr1: 'FILED',
      gstr3b: 'FILED',
      gstr9: 'PENDING',
      dueDate: '20th Next Month',
    },
  });
});

export default router;
