import { z } from 'zod';

/**
 * Zod runtime validation schemas for payloads received from the SANKALP backend.
 */

// Live sale pushed over the WebSocket telemetry stream
export const LiveSaleSchema = z.object({
  type: z.literal('LIVE_SALE'),
  timestamp: z.string(),
  city: z.string(),
  amountINR: z.number().positive(),
  gstRate: z.string(),
  paymentMethod: z.string(),
});

export type LiveSale = z.infer<typeof LiveSaleSchema>;

// POST /api/sync/tally
export const TallySyncResultSchema = z.object({
  status: z.enum(['SUCCESS', 'ERROR']),
  syncTimestamp: z.string(),
  invoicesSynced: z.number().int().nonnegative(),
  totalAmountSyncedCr: z.number().nonnegative(),
  gstReconciledPercent: z.number(),
  message: z.string(),
});

export type TallySyncResult = z.infer<typeof TallySyncResultSchema>;
