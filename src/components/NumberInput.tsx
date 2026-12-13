import { useEffect, useState, type InputHTMLAttributes } from "react";

interface NumberInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "min" | "max"> {
  value: number;
  /** Called only with a finite value inside [min, max]. */
  onCommit: (value: number) => void;
  min?: number;
  max?: number;
}

/**
 * Numeric input that keeps the user's in-progress text (empty, "0.", "-") locally and only
 * commits parseable, in-range values. Invalid text is flagged and reverted on blur, so fields
 * can be cleared and retyped without snapping back mid-edit.
 */
export function NumberInput({
  value,
  onCommit,
  min,
  max,
  className = "",
  onBlur,
  onKeyDown,
  ...rest
}: NumberInputProps) {
  const [draft, setDraft] = useState<string>(() => String(value));

  useEffect(() => {
    setDraft((current) => (current.trim() !== "" && Number(current) === value ? current : String(value)));
  }, [value]);

  const parsed = draft.trim() === "" ? Number.NaN : Number(draft);
  const isValid =
    Number.isFinite(parsed) &&
    (min === undefined || parsed >= min) &&
    (max === undefined || parsed <= max);

  return (
    <input
      {...rest}
      type="number"
      inputMode="decimal"
      min={min}
      max={max}
      value={draft}
      aria-invalid={!isValid || undefined}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        const next = raw.trim() === "" ? Number.NaN : Number(raw);
        if (
          Number.isFinite(next) &&
          (min === undefined || next >= min) &&
          (max === undefined || next <= max) &&
          next !== value
        ) {
          onCommit(next);
        }
      }}
      onBlur={(e) => {
        if (!isValid) setDraft(String(value));
        onBlur?.(e);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setDraft(String(value));
          e.currentTarget.blur();
        } else if (e.key === "Enter") {
          e.currentTarget.blur();
        }
        onKeyDown?.(e);
      }}
      className={`${className} ${isValid ? "" : "border-rose-500/70! text-rose-200!"}`}
    />
  );
}
