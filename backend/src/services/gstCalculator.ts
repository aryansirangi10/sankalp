/**
 * Indian GST (Goods and Services Tax) Computation Engine
 */
export interface GstBreakdown {
  taxableValue: number;
  gstRate: number;
  isInterState: boolean;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
}

export function calculateGst(
  taxableValue: number,
  gstRate: number,
  sellerStateCode: string,
  buyerStateCode: string
): GstBreakdown {
  const isInterState = sellerStateCode !== buyerStateCode;
  const totalTax = (taxableValue * gstRate) / 100;

  if (isInterState) {
    return {
      taxableValue,
      gstRate,
      isInterState: true,
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: totalTax,
      totalAmount: taxableValue + totalTax,
    };
  } else {
    const halfTax = totalTax / 2;
    return {
      taxableValue,
      gstRate,
      isInterState: false,
      cgstAmount: halfTax,
      sgstAmount: halfTax,
      igstAmount: 0,
      totalAmount: taxableValue + totalTax,
    };
  }
}
