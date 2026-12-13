import type { ReactNode } from "react";

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  /** Classes applied when this option is active (defaults to the cyan accent). */
  activeClass?: string;
  title?: string;
}

interface SegmentedProps<T extends string> {
  value: T | null;
  options: ReadonlyArray<SegmentedOption<T>>;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
}

const DEFAULT_ACTIVE = "bg-cyan-500/20 text-cyan-200 border-cyan-500/40";

/** Compact pill toggle group with aria-pressed state, used for all scenario switches. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  className = "",
}: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex max-w-full rounded-lg border border-slate-700 bg-[#090d14] p-0.5 text-xs ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            title={opt.title}
            onClick={() => onChange(opt.value)}
            className={`inline-flex min-w-0 items-center justify-center gap-1 rounded-md border px-2.5 py-1.5 text-center font-medium transition-colors sm:whitespace-nowrap ${
              active
                ? (opt.activeClass ?? DEFAULT_ACTIVE)
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
