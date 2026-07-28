import { z } from 'zod';

/**
 * Zod Runtime Validation Schemas for SANKALP Platform
 */

// 1. Sale Schema with strict GST invoice format regex & positive amount check
export const SaleSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  state: z.string().length(2, 'Use 2-letter state code like MH, GJ, DL'),
  gstRate: z.enum(['0', '5', '12', '18', '28']),
  isInterState: z.boolean(),
  invoiceNumber: z.string().regex(/^INV-\d{4}-\d{6}$/, 'Invalid GST invoice format'),
  customerName: z.string().optional(),
  city: z.string().optional(),
});

// Auto-generated TypeScript type
export type Sale = z.infer<typeof SaleSchema>;

// 2. State Performance Validation Schema
export const StatePerformanceSchema = z.object({
  code: z.string().length(2),
  name: z.string(),
  gstCode: z.string(),
  revenueCrores: z.number().nonnegative(),
  growth: z.number(),
  status: z.enum(['HIGH GROWTH', 'OPTIMAL', 'MONITOR', 'CRITICAL']),
  topCity: z.string(),
  extrusionHeight: z.number().nonnegative(),
  colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color'),
});

export type StatePerformanceData = z.infer<typeof StatePerformanceSchema>;

// 3. GST Breakdown Schema
export const GstBreakdownSchema = z.object({
  totalGstLiability: z.number().nonnegative(),
  cgstAmount: z.number().nonnegative(),
  sgstAmount: z.number().nonnegative(),
  igstAmount: z.number().nonnegative(),
  itcClaimed: z.number().nonnegative(),
  netPayable: z.number(),
});

export type GstBreakdownData = z.infer<typeof GstBreakdownSchema>;

// 4. AI Query Schema
export const AiQuerySchema = z.object({
  query: z.string().min(1, 'Query cannot be empty'),
  language: z.enum(['EN', 'HI', 'GU', 'MR', 'BN', 'TA']).default('EN'),
});

export type AiQueryData = z.infer<typeof AiQuerySchema>;

/**
 * Runtime Sale Processor with Zod Parsing
 * Catches malformed payload bugs before they reach Three.js WebGL scene
 */
export function processSale(data: unknown): Sale | null {
  try {
    const sale = SaleSchema.parse(data);
    return sale;
  } catch (error) {
    console.warn('⚠️ SANKALP Zod Validation Error:', error);
    return null;
  }
}
