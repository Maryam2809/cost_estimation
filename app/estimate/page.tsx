"use client";

import Link from "next/link";
import { useReducer, useState } from "react";
import { emptyScenario } from "@/lib/engine/scenarios";
import { validateScenario } from "@/lib/engine/validate";
import { scenarioReducer } from "@/lib/state/scenarioReducer";
import { CostRiskStep } from "./_components/CostRiskStep";
import { EffortStep } from "./_components/EffortStep";
import { ScopeStep } from "./_components/ScopeStep";
import { SizeStep } from "./_components/SizeStep";
import { Stepper } from "./_components/Stepper";
import { SummaryStep } from "./_components/SummaryStep";

const STEPS = [
  { id: 1, label: "Scope", technique: "Describe" },
  { id: 2, label: "Size", technique: "FPA" },
  { id: 3, label: "Effort", technique: "COCOMO" },
  { id: 4, label: "Cost & Risk", technique: "PERT" },
  { id: 5, label: "Summary", technique: "Review" },
];

export default function EstimatePage() {
  const [scenario, dispatch] = useReducer(scenarioReducer, undefined, emptyScenario);
  const [step, setStep] = useState(1);

  const validationErrors = validateScenario(scenario);
  const canSeeSummary = validationErrors.length === 0;

  const goNext = () => setStep((current) => Math.min(5, current + 1));
  const goPrev = () => setStep((current) => Math.max(1, current - 1));

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-5 flex items-center justify-between text-sm print:hidden">
        <Link href="/" className="font-medium text-qm-accent hover:text-teal-900">
          Home
        </Link>
        <button
          type="button"
          className="font-medium text-slate-500 hover:text-qm-clay"
          onClick={() => {
            if (confirm("Reset the whole scenario? All inputs will be lost.")) {
              dispatch({ type: "RESET" });
              setStep(1);
            }
          }}
        >
          Reset scenario
        </button>
      </div>

      <div className="print:hidden">
        <Stepper steps={STEPS} current={step} onJump={(target) => setStep(target)} />
      </div>

      <div className="mt-6">
        {step === 1 && <ScopeStep scenario={scenario} dispatch={dispatch} />}
        {step === 2 && <SizeStep scenario={scenario} dispatch={dispatch} />}
        {step === 3 && <EffortStep scenario={scenario} dispatch={dispatch} />}
        {step === 4 && <CostRiskStep scenario={scenario} dispatch={dispatch} />}
        {step === 5 && <SummaryStep scenario={scenario} />}
      </div>

      {step === 5 && !canSeeSummary && (
        <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 print:hidden">
          <p className="font-semibold">The scenario has unfilled gaps. The numbers still compute, but the summary is incomplete:</p>
          <ul className="mt-2 list-disc pl-5">
            {validationErrors.map((error) => (
              <li key={error.field}>{error.message}</li>
            ))}
          </ul>
        </div>
      )}

      <nav className="mt-8 flex items-center justify-between border-t border-qm-line pt-4 print:hidden">
        <button type="button" className="btn-secondary" onClick={goPrev} disabled={step === 1}>
          Back
        </button>
        <p className="text-xs font-medium text-slate-500">
          Step {step} of {STEPS.length}
        </p>
        <button type="button" className="btn-primary" onClick={goNext} disabled={step === 5}>
          Next
        </button>
      </nav>
    </main>
  );
}
