import { formatINR } from '../utils/calculateEMI';

export default function EMIResult({ principal, result, totalMonths }) {
  if (!result || !Number.isFinite(principal)) {
    return (
      <div
        aria-live="polite"
        className="flex h-full min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center"
      >
        <p className="text-sm font-semibold text-slate-700">
          Enter valid loan details
        </p>
        <p className="mt-1 max-w-xs text-xs text-slate-500">
          Please fix the highlighted input errors to view your monthly EMI and
          total interest breakdown.
        </p>
      </div>
    );
  }

  const { emi, totalInterest, totalPayment } = result;
  const principalShare = totalPayment > 0 ? (principal / totalPayment) * 100 : 100;
  const interestShare = 100 - principalShare;

  return (
    <div
      aria-live="polite"
      className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6"
    >
      <div className="space-y-4">
        <div className="rounded-xl bg-indigo-600 p-5 text-white shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-100">
            Monthly EMI
          </p>
          <p className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
            {formatINR(emi)}
          </p>
          <p className="mt-1 text-xs text-indigo-100">
            For {totalMonths} {totalMonths === 1 ? 'month' : 'months'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Total Interest
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {formatINR(totalInterest)}
          </p>
        </div>

        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-indigo-600" />
              Principal ({principalShare.toFixed(1)}%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-400" />
              Interest ({interestShare.toFixed(1)}%)
            </span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="bg-indigo-600 transition-all duration-300"
              style={{ width: `${principalShare}%` }}
            />
            <div
              className="bg-amber-400 transition-all duration-300"
              style={{ width: `${interestShare}%` }}
            />
          </div>
        </div>
      </div>

      <dl className="mt-6 space-y-2.5 border-t border-slate-200 pt-4 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-slate-600">Principal amount</dt>
          <dd className="font-semibold text-slate-900">{formatINR(principal)}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-slate-600">Total interest</dt>
          <dd className="font-semibold text-slate-900">
            {formatINR(totalInterest)}
          </dd>
        </div>
        <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-base">
          <dt className="font-semibold text-slate-800">Total payable amount</dt>
          <dd className="font-bold text-slate-900">{formatINR(totalPayment)}</dd>
        </div>
      </dl>
    </div>
  );
}
