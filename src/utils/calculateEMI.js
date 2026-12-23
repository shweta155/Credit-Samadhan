export const LOAN_LIMITS = {
  amount: { min: 1000, max: 10000000, step: 1 },
  rate: { min: 0, max: 50, step: 0.01 },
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
 * Uses log1p/expm1 to remain numerically stable for extremely small positive interest rates.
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
  // Numerically stable computation of (1 + r)^N - 1 for tiny r
  const expm1Factor = Math.expm1(totalMonths * Math.log1p(monthlyRate));

  if (!Number.isFinite(expm1Factor) || expm1Factor <= 0) {
    const emi = principal / totalMonths;
    return Number.isFinite(emi)
      ? { emi, totalPayment: principal, totalInterest: 0 }
      : null;
  }

  const emi = principal * monthlyRate * (1 + 1 / expm1Factor);
  const totalPayment = emi * totalMonths;
  const rawInterest = totalPayment - principal;
  const totalInterest = rawInterest < 0 ? 0 : rawInterest;
  const safeTotalPayment = rawInterest < 0 ? principal : totalPayment;

  if (
    !Number.isFinite(emi) ||
    !Number.isFinite(safeTotalPayment) ||
    !Number.isFinite(totalInterest)
  ) {
    return null;
  }

  return { emi, totalPayment: safeTotalPayment, totalInterest };
}
