/**
 * Indian Numbering & Currency System Utilities (Lakh / Crore)
 */

export function formatRupees(amountInCrores: number): string {
  if (amountInCrores >= 1) {
    return `₹${amountInCrores.toLocaleString('en-IN', { maximumFractionDigits: 1 })} Cr`;
  } else {
    const lakhs = amountInCrores * 100;
    return `₹${lakhs.toLocaleString('en-IN', { maximumFractionDigits: 1 })} Lakh`;
  }
}

/** Compact crore value for tight spaces: 3247.8 → "₹3.2K Cr", 412 → "₹412 Cr". */
export function formatCrCompact(amountInCrores: number): string {
  return amountInCrores >= 1000
    ? `₹${(amountInCrores / 1000).toFixed(1)}K Cr`
    : `₹${amountInCrores.toLocaleString('en-IN', { maximumFractionDigits: amountInCrores < 10 ? 1 : 0 })} Cr`;
}

/** Rupee amount in units → lakh/crore wording: 245000 → "₹2.45 L". */
export function formatINRCompact(rupees: number): string {
  if (rupees >= 1e7) return `₹${(rupees / 1e7).toFixed(2)} Cr`;
  if (rupees >= 1e5) return `₹${(rupees / 1e5).toFixed(2)} L`;
  return `₹${rupees.toLocaleString('en-IN')}`;
}

export function formatIndianNumber(num: number): string {
  return num.toLocaleString('en-IN');
}

export const INDIAN_FY_MONTHS = [
  'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'
];
