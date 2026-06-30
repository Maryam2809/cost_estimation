"use client";

import { TECHNIQUE_META } from "@/lib/engine/constants";
import type { Technique } from "@/lib/engine/types";

interface Props {
  selected: Technique;
  onSelect: (technique: Technique) => void;
}

const ORDER: Technique[] = ["fpa", "cocomo"];

export function TechniquePicker({ selected, onSelect }: Props) {
  return (
    <div role="radiogroup" aria-label="Estimation technique" className="grid gap-4 md:grid-cols-2">
      {ORDER.map((t) => {
        const meta = TECHNIQUE_META[t];
        const active = selected === t;
        return (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onSelect(t)}
            className={`flex h-full flex-col rounded-lg border p-5 text-left transition-colors ${
              active
                ? "border-qm-accent bg-qm-soft ring-1 ring-qm-accent"
                : "border-qm-line bg-white hover:border-qm-accent hover:bg-qm-mist"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="pill bg-white/70 text-qm-accent">{t.toUpperCase()}</span>
              <span
                aria-hidden
                className={`inline-flex h-5 w-5 items-center justify-center rounded-full border ${
                  active ? "border-qm-accent bg-qm-accent text-white" : "border-slate-300 text-transparent"
                }`}
              >
                ✓
              </span>
            </div>
            <h3 className="mt-3 text-lg font-semibold text-qm-ink">{meta.name}</h3>
            <p className="text-sm font-medium text-qm-accent">{meta.tagline}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">{meta.bestWhen}</p>
            <div className="mt-auto pt-4">
              <p className="font-mono text-xs text-slate-500">{meta.formula}</p>
              <p className="mt-1 text-xs text-slate-400">Outputs: {meta.outputs}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
