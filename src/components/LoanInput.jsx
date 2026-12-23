import { useId } from 'react';

export default function LoanInput({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  sliderMin,
  sliderMax,
  sliderStep,
  sliderValue: externalSliderValue,
  onSliderChange,
  prefix,
  suffix,
  minLabel,
  maxLabel,
  error,
  headerAction,
}) {
  const inputId = useId();
  const sliderId = useId();
  const errorId = useId();

  const resolvedSliderMin = sliderMin ?? min;
  const resolvedSliderMax = sliderMax ?? max;
  const resolvedSliderStep = sliderStep ?? step;

  const numericValue = Number(value);
  const isValidNumber = value.trim() !== '' && Number.isFinite(numericValue);
  const computedSliderValue =
    externalSliderValue !== undefined
      ? externalSliderValue
      : isValidNumber
        ? Math.min(Math.max(numericValue, resolvedSliderMin), resolvedSliderMax)
        : resolvedSliderMin;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-slate-700"
        >
          {label}
        </label>
        {headerAction}
      </div>

      <div
        className={`flex items-center rounded-xl border bg-white px-3.5 py-2.5 transition-colors focus-within:ring-2 ${
          error
            ? 'border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-200'
            : 'border-slate-300 focus-within:border-indigo-500 focus-within:ring-indigo-200'
        }`}
      >
        {prefix && (
          <span className="mr-2 select-none text-sm font-semibold text-slate-500">
            {prefix}
          </span>
        )}
        <input
          id={inputId}
          type="number"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          min={min}
          max={max}
          step="any"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="w-full bg-transparent text-base font-semibold text-slate-900 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        {suffix && (
          <span className="ml-2 select-none text-sm font-medium text-slate-500">
            {suffix}
          </span>
        )}
      </div>

      <div className="space-y-1 pt-1">
        <input
          id={sliderId}
          type="range"
          min={resolvedSliderMin}
          max={resolvedSliderMax}
          step={resolvedSliderStep}
          value={computedSliderValue}
          onChange={(e) =>
            onSliderChange ? onSliderChange(e.target.value) : onChange(e.target.value)
          }
          aria-label={`${label} slider`}
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2"
        />
        <div className="flex justify-between text-xs font-medium text-slate-600">
          <span>{minLabel ?? resolvedSliderMin}</span>
          <span>{maxLabel ?? resolvedSliderMax}</span>
        </div>
      </div>

      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
