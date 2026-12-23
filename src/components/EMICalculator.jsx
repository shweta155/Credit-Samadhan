import { useState } from 'react';
import { calculateEMI, LOAN_LIMITS } from '../utils/calculateEMI';
import LoanInput from './LoanInput';
import EMIResult from './EMIResult';

function formatTenureDisplay(months, unit) {
  if (unit === 'months') {
    return String(months);
  }
  const years = months / 12;
  return Number.isInteger(years) ? String(years) : String(parseFloat(years.toFixed(4)));
}

function validateAmount(raw) {
  if (raw.trim() === '') {
    return { valid: false, value: null, error: 'Loan amount is required.' };
  }
  const num = Number(raw);
  if (!Number.isFinite(num)) {
    return { valid: false, value: null, error: 'Please enter a valid number.' };
  }
  if (num <= 0) {
    return { valid: false, value: null, error: 'Loan amount must be greater than 0.' };
  }
  if (num < LOAN_LIMITS.amount.min || num > LOAN_LIMITS.amount.max) {
    return {
      valid: false,
      value: null,
      error: 'Loan amount must be between ₹1,000 and ₹1,00,00,000.',
    };
  }
  return { valid: true, value: num, error: '' };
}

function validateRate(raw) {
  if (raw.trim() === '') {
    return { valid: false, value: null, error: 'Interest rate is required.' };
  }
  const num = Number(raw);
  if (!Number.isFinite(num)) {
    return { valid: false, value: null, error: 'Please enter a valid number.' };
  }
  if (num < LOAN_LIMITS.rate.min) {
    return { valid: false, value: null, error: 'Interest rate cannot be negative.' };
  }
  if (num > LOAN_LIMITS.rate.max) {
    return {
      valid: false,
      value: null,
      error: `Interest rate cannot exceed ${LOAN_LIMITS.rate.max}%.`,
    };
  }
  return { valid: true, value: num, error: '' };
}

function validateTenure(raw, unit) {
  if (raw.trim() === '') {
    return { valid: false, months: null, error: 'Loan tenure is required.' };
  }
  const num = Number(raw);
  if (!Number.isFinite(num)) {
    return { valid: false, months: null, error: 'Please enter a valid number.' };
  }
  if (num <= 0) {
    return { valid: false, months: null, error: 'Loan tenure must be greater than 0.' };
  }

  const rawMonths = unit === 'years' ? num * 12 : num;
  const roundedMonths = Math.round(rawMonths);

  if (Math.abs(rawMonths - roundedMonths) > 1e-4) {
    return {
      valid: false,
      months: null,
      error:
        unit === 'years'
          ? 'Enter years that equal a whole number of months (e.g., 1.5 years = 18 months).'
          : 'Loan tenure in months must be a whole number.',
    };
  }

  if (
    roundedMonths < LOAN_LIMITS.tenureMonths.min ||
    roundedMonths > LOAN_LIMITS.tenureMonths.max
  ) {
    return {
      valid: false,
      months: null,
      error:
        unit === 'years'
          ? 'Loan tenure must be between 1 month and 30 years.'
          : 'Loan tenure must be between 1 and 360 months.',
    };
  }

  return { valid: true, months: roundedMonths, error: '' };
}

export default function EMICalculator({
  defaultAmount = 500000,
  defaultRate = 10,
  defaultTenureMonths = 60,
  defaultUnit = 'years',
}) {
  const [amountInput, setAmountInput] = useState(String(defaultAmount));
  const [rateInput, setRateInput] = useState(String(defaultRate));
  const [tenureUnit, setTenureUnit] = useState(defaultUnit);
  const [tenureInput, setTenureInput] = useState(() =>
    formatTenureDisplay(defaultTenureMonths, defaultUnit)
  );
  // Canonical tenure in whole months preserved across unit switches (e.g. 1 mo -> 0.0833 yrs -> 1 mo)
  const [canonicalMonths, setCanonicalMonths] = useState(defaultTenureMonths);

  const amountCheck = validateAmount(amountInput);
  const rateCheck = validateRate(rateInput);

  const tenureCheck =
    canonicalMonths !== null
      ? { valid: true, months: canonicalMonths, error: '' }
      : validateTenure(tenureInput, tenureUnit);

  const isAllValid = amountCheck.valid && rateCheck.valid && tenureCheck.valid;

  const emiResult = isAllValid
    ? calculateEMI(amountCheck.value, rateCheck.value, tenureCheck.months)
    : null;

  const handleTenureInputChange = (raw) => {
    setTenureInput(raw);
    const check = validateTenure(raw, tenureUnit);
    setCanonicalMonths(check.valid ? check.months : null);
  };

  const handleTenureSliderChange = (rawMonths) => {
    const months = Math.round(Number(rawMonths));
    setCanonicalMonths(months);
    setTenureInput(formatTenureDisplay(months, tenureUnit));
  };

  const handleUnitChange = (nextUnit) => {
    if (nextUnit === tenureUnit) return;

    if (canonicalMonths !== null) {
      setTenureInput(formatTenureDisplay(canonicalMonths, nextUnit));
    }
    setTenureUnit(nextUnit);
  };

  const handleReset = () => {
    setAmountInput(String(defaultAmount));
    setRateInput(String(defaultRate));
    setTenureUnit(defaultUnit);
    setCanonicalMonths(defaultTenureMonths);
    setTenureInput(formatTenureDisplay(defaultTenureMonths, defaultUnit));
  };

  const tenureSliderValue =
    canonicalMonths ?? LOAN_LIMITS.tenureMonths.min;

  return (
    <section
      aria-label="Loan EMI Calculator"
      className="mx-auto w-full max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <header className="mb-8 flex flex-col gap-2 border-b border-slate-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Loan EMI Calculator
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Calculate your monthly loan repayment and total interest payable
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="self-start rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:self-auto"
        >
          Reset Calculator
        </button>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <LoanInput
            label="Loan Amount"
            value={amountInput}
            onChange={setAmountInput}
            min={LOAN_LIMITS.amount.min}
            max={LOAN_LIMITS.amount.max}
            step={LOAN_LIMITS.amount.step}
            prefix="₹"
            minLabel="₹1,000"
            maxLabel="₹1,00,00,000"
            error={amountCheck.error}
          />

          <LoanInput
            label="Annual Interest Rate"
            value={rateInput}
            onChange={setRateInput}
            min={LOAN_LIMITS.rate.min}
            max={LOAN_LIMITS.rate.max}
            step={LOAN_LIMITS.rate.step}
            suffix="%"
            minLabel="0%"
            maxLabel="50%"
            error={rateCheck.error}
          />

          <LoanInput
            label="Loan Tenure"
            value={tenureInput}
            onChange={handleTenureInputChange}
            min={tenureUnit === 'years' ? 1 / 12 : 1}
            max={tenureUnit === 'years' ? 30 : 360}
            sliderMin={LOAN_LIMITS.tenureMonths.min}
            sliderMax={LOAN_LIMITS.tenureMonths.max}
            sliderStep={1}
            sliderValue={tenureSliderValue}
            onSliderChange={handleTenureSliderChange}
            suffix={tenureUnit === 'years' ? 'yrs' : 'mos'}
            minLabel={tenureUnit === 'years' ? '1 mo (0.08 yrs)' : '1 mo'}
            maxLabel={tenureUnit === 'years' ? '30 yrs' : '360 mos'}
            error={tenureCheck.error}
            headerAction={
              <div
                role="group"
                aria-label="Loan tenure unit"
                className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
              >
                <button
                  type="button"
                  aria-pressed={tenureUnit === 'years'}
                  onClick={() => handleUnitChange('years')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    tenureUnit === 'years'
                      ? 'bg-white text-indigo-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Years
                </button>
                <button
                  type="button"
                  aria-pressed={tenureUnit === 'months'}
                  onClick={() => handleUnitChange('months')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    tenureUnit === 'months'
                      ? 'bg-white text-indigo-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Months
                </button>
              </div>
            }
          />
        </div>

        <div className="lg:col-span-6">
          <EMIResult
            principal={amountCheck.value}
            result={emiResult}
            totalMonths={tenureCheck.months}
          />
        </div>
      </div>

      <p className="mt-8 border-t border-slate-100 pt-4 text-xs text-slate-600">
        This calculator provides estimated EMI values. Actual loan repayments may
        vary depending on lender terms, fees, and charges.
      </p>
    </section>
  );
}
