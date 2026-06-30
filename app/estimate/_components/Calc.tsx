"use client";

interface CalcLine {
  label?: string;
  expression: string;
}

interface Props {
  title?: string;
  lines: CalcLine[];
  result?: { label: string; value: string };
  note?: string;
}

export function Calc({ title, lines, result, note }: Props) {
  return (
    <div className="rounded-lg border border-qm-line bg-slate-50/70 p-4 text-sm">
      {title && <p className="mb-2 font-sans text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</p>}
      <div className="space-y-1 text-slate-800">
        {lines.map((line, index) => (
          <div key={index} className="flex gap-3">
            {line.label ? <span className="w-32 shrink-0 font-sans text-xs text-slate-500">{line.label}</span> : null}
            <code className="whitespace-pre-wrap break-words font-calc">{line.expression}</code>
          </div>
        ))}
      </div>
      {result && (
        <div className="mt-2 flex items-baseline gap-3 border-t border-qm-line pt-2">
          <span className="font-sans text-xs font-semibold uppercase tracking-wide text-qm-accent">{result.label}</span>
          <code className="font-calc text-base font-bold text-qm-ink">{result.value}</code>
        </div>
      )}
      {note && <p className="mt-2 font-sans text-xs text-slate-500">{note}</p>}
    </div>
  );
}
