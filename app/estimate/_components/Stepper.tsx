"use client";

interface Step {
  id: number;
  label: string;
  technique?: string;
}

interface Props {
  steps: Step[];
  current: number;
  onJump: (step: number) => void;
}

export function Stepper({ steps, current, onJump }: Props) {
  return (
    <nav aria-label="Estimation steps" className="card p-2">
      <ol className="flex flex-col gap-2 sm:flex-row">
        {steps.map((step) => {
          const isActive = step.id === current;
          const isDone = step.id < current;
          return (
            <li key={step.id} className="sm:flex-1">
              <button
                type="button"
                onClick={() => onJump(step.id)}
                className={`flex min-h-14 w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                  isActive
                    ? "bg-qm-ink text-white"
                    : isDone
                      ? "bg-qm-soft text-qm-ink hover:bg-teal-100"
                      : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-semibold ${
                    isActive ? "bg-white text-qm-ink" : isDone ? "bg-qm-accent text-white" : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {step.id}
                </span>
                <span>
                  <span className="block font-semibold">{step.label}</span>
                  {step.technique && (
                    <span className={`block text-xs ${isActive ? "text-slate-200" : "text-slate-500"}`}>
                      {step.technique}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
