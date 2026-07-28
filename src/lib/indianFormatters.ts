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

export function formatIndianNumber(num: number): string {
  return num.toLocaleString('en-IN');
}

export const INDIAN_FY_MONTHS = [
  'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'
];
