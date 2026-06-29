"use client";

import { gbp } from "@/lib/format";

interface Props {
  low: number;
  mostLikely: number;
  high: number;
  expected: number;
}

// Simple horizontal range bar showing where O, M, P and Expected sit
// relative to each other. Pure CSS, no charting library.
export function RangeBar({ low, mostLikely, high, expected }: Props) {
  if (!Number.isFinite(low) || !Number.isFinite(high) || high <= low) {
    return <p className="text-sm text-slate-500">Range not available yet.</p>;
  }
  const span = high - low;
  const pos = (v: number) => `${Math.max(0, Math.min(100, ((v - low) / span) * 100))}%`;

  return (
    <div className="select-none">
      <div className="relative h-3 rounded-full bg-gradient-to-r from-emerald-200 via-amber-200 to-rose-200">
        <span
          aria-hidden
          className="absolute top-1/2 h-5 w-0.5 -translate-y-1/2 bg-qm-ink"
          style={{ left: pos(mostLikely) }}
        />
        <span
          aria-hidden
          className="absolute top-1/2 h-4 w-0.5 -translate-y-1/2 bg-qm-clay"
          style={{ left: pos(expected) }}
        />
      </div>
      <div className="mt-2 flex justify-between text-xs text-slate-600">
        <span>
          <strong className="text-emerald-700">Optimistic</strong>
          <br />
          {gbp(low)}
        </span>
        <span className="text-center">
          <strong className="text-qm-ink">Most likely</strong>
          <br />
          {gbp(mostLikely)}
        </span>
        <span className="text-right">
          <strong className="text-rose-700">Pessimistic</strong>
          <br />
          {gbp(high)}
        </span>
      </div>
      <p className="mt-2 text-center text-xs text-slate-500">
        Clay tick: PERT expected = <strong className="text-qm-clay">{gbp(expected)}</strong>
      </p>
    </div>
  );
}
