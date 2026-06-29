"use client";

interface Props {
  step: number;
  title: string;
  technique?: string;
  blurb: string;
}

export function TechniqueHeader({ step, title, technique, blurb }: Props) {
  return (
    <header className="mb-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-qm-accent">Step {step}</p>
      <div className="mt-1 flex flex-wrap items-baseline gap-2">
        <h2 className="text-2xl font-semibold tracking-tight text-qm-ink">{title}</h2>
        {technique && <span className="pill bg-qm-soft text-qm-accent">{technique}</span>}
      </div>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{blurb}</p>
    </header>
  );
}
