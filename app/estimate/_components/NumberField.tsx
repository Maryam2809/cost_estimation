"use client";

import { useEffect, useState } from "react";

interface Props {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  integer?: boolean;
  id?: string;
  className?: string;
  placeholder?: string;
  invalid?: boolean;
  prefix?: string;
  suffix?: string;
}

// A number input that does NOT fight the user.
// - lets the field be cleared / hold a partial value ("", "-", "1.") while typing
// - reports a parsed number via onChange (0 when empty)
// - clamps to [min, max] and truncates to integer ONLY on blur, so typing is smooth
// - re-syncs from the external value when not focused (handles Reset, etc.)
export function NumberField({
  value,
  onChange,
  min,
  max,
  step,
  integer,
  id,
  className,
  placeholder,
  invalid,
  prefix,
  suffix,
}: Props) {
  const [text, setText] = useState<string>(Number.isFinite(value) ? String(value) : "");
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setText(Number.isFinite(value) ? String(value) : "");
  }, [value, focused]);

  const handleChange = (raw: string) => {
    setText(raw);
    if (raw.trim() === "" || raw === "-" || raw === "." || raw === "-.") {
      onChange(0);
      return;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return; // ignore junk; keep last good value
    onChange(integer ? Math.trunc(parsed) : parsed);
  };

  const handleBlur = () => {
    setFocused(false);
    let n = Number(text);
    if (text.trim() === "" || !Number.isFinite(n)) {
      n = Number.isFinite(value) ? value : 0;
    }
    if (integer) n = Math.trunc(n);
    if (typeof min === "number" && n < min) n = min;
    if (typeof max === "number" && n > max) n = max;
    setText(String(n));
    onChange(n);
  };

  const input = (
    <input
      id={id}
      type="number"
      inputMode={integer ? "numeric" : "decimal"}
      className={className ?? "field"}
      value={text}
      min={min}
      max={max}
      step={step}
      placeholder={placeholder}
      aria-invalid={invalid || undefined}
      onFocus={() => setFocused(true)}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={handleBlur}
    />
  );

  if (!prefix && !suffix) return input;

  return (
    <div
      className={`flex items-stretch overflow-hidden rounded-md border ${
        invalid ? "border-rose-400" : "border-qm-line"
      } bg-white focus-within:border-qm-accent focus-within:ring-2 focus-within:ring-teal-100`}
    >
      {prefix && (
        <span className="flex items-center bg-qm-mist px-2.5 text-sm text-slate-500">{prefix}</span>
      )}
      <input
        id={id}
        type="number"
        inputMode={integer ? "numeric" : "decimal"}
        className="block w-full border-0 bg-transparent px-3 py-2 text-sm text-qm-ink placeholder:text-slate-400 focus:outline-none focus:ring-0"
        value={text}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        onFocus={() => setFocused(true)}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
      />
      {suffix && (
        <span className="flex items-center bg-qm-mist px-2.5 text-sm text-slate-500">{suffix}</span>
      )}
    </div>
  );
}
