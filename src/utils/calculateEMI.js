export const LOAN_LIMITS = {
  amount: { min: 1000, max: 10000000, step: 1000 },
  rate: { min: 0, max: 50, step: 0.1 },
  tenureMonths: { min: 1, max: 360 },
};

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats a finite number as Indian Rupees (e.g. ₹5,00,000.00).
 * Rounds only at display time.
 */
export function formatINR(value) {
  if (!Number.isFinite(value)) {
    return '₹0.00';
  }
  return inrFormatter.format(value);
}

/**
 * Calculates monthly EMI, total payment, and total interest with full precision.
 * Returns null if inputs are invalid or would produce NaN/Infinity.
 *
 * @param {number} principal - Loan amount (> 0)
 * @param {number} annualRate - Annual interest rate in % (>= 0)
 * @param {number} totalMonths - Loan tenure in months (positive integer)
 * @returns {{ emi: number, totalPayment: number, totalInterest: number } | null}
 */
export function calculateEMI(principal, annualRate, totalMonths) {
  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualRate) ||
    !Number.isInteger(totalMonths) ||
    principal <= 0 ||
    annualRate < 0 ||
    totalMonths <= 0
  ) {
    return null;
  }

  if (annualRate === 0) {
    const emi = principal / totalMonths;
    const totalPayment = principal;
    const totalInterest = 0;

    if (!Number.isFinite(emi)) return null;
    return { emi, totalPayment, totalInterest };
  }

  const monthlyRate = annualRate / 12 / 100;
  const growthFactor = Math.pow(1 + monthlyRate, totalMonths);
  const denominator = growthFactor - 1;

  if (!Number.isFinite(growthFactor) || denominator === 0) {
    return null;
  }

  const emi = (principal * monthlyRate * growthFactor) / denominator;
  const totalPayment = emi * totalMonths;
  const totalInterest = totalPayment - principal;

  if (
    !Number.isFinite(emi) ||
    !Number.isFinite(totalPayment) ||
    !Number.isFinite(totalInterest)
  ) {
    return null;
  }

  return { emi, totalPayment, totalInterest };
}
