"use client";

import Link from "next/link";
import { useMemo, useReducer, useState } from "react";
import { emptyScenario } from "@/lib/engine/scenarios";
import { stepErrors } from "@/lib/engine/validate";
import { scenarioReducer } from "@/lib/state/scenarioReducer";
import { CocomoRoute } from "./_components/CocomoRoute";
import { ScopeStep } from "./_components/ScopeStep";
import { Stepper } from "./_components/Stepper";
import { SummaryStep } from "./_components/SummaryStep";
import { TechniqueHeader } from "./_components/TechniqueHeader";

const STEPS = [
  { id: 1, label: "Scope", technique: "Project context" },
  { id: 2, label: "COCOMO", technique: "Enter inputs" },
  { id: 3, label: "Summary", technique: "Result & working" },
];

export default function EstimatePage() {
  const [scenario, dispatch] = useReducer(scenarioReducer, undefined, emptyScenario);
  const [step, setStep] = useState(1);
  const [furthest, setFurthest] = useState(1);
  const [attemptedNext, setAttemptedNext] = useState(false);

  const errors = useMemo(() => stepErrors(scenario, step), [scenario, step]);
  const currentStepValid = errors.length === 0;

  const goTo = (target: number) => {
    // free movement only to steps already unlocked
    if (target <= furthest) {
      setStep(target);
      setAttemptedNext(false);
    }
  };

  const goNext = () => {
    if (!currentStepValid) {
      setAttemptedNext(true);
      return;
    }
    const next = Math.min(STEPS.length, step + 1);
    setStep(next);
    setFurthest((f) => Math.max(f, next));
    setAttemptedNext(false);
  };

  const goPrev = () => {
    setStep((s) => Math.max(1, s - 1));
    setAttemptedNext(false);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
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
              setFurthest(1);
              setAttemptedNext(false);
            }
          }}
        >
          Reset scenario
        </button>
      </div>

      <div className="print:hidden">
        <Stepper steps={STEPS} current={step} onJump={goTo} />
      </div>

      <div className="mt-6">
        {step === 1 && <ScopeStep scenario={scenario} dispatch={dispatch} />}

        {step === 2 && (
          <div className="space-y-6">
            <TechniqueHeader
              step={2}
              title="COCOMO calculation"
              technique="COCOMO"
              blurb="Enter the project type, size in Thousands of Lines of Code (KLOC), and average salary. The worked result appears on the summary page."
            />
            <CocomoRoute scenario={scenario} dispatch={dispatch} errors={errors} />
          </div>
        )}

        {step === 3 && <SummaryStep scenario={scenario} />}
      </div>

      {attemptedNext && !currentStepValid && (
        <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 print:hidden">
          <p className="font-semibold">Please fix the following before continuing:</p>
          <ul className="mt-2 list-disc pl-5">
            {errors.map((e) => (
              <li key={e.field + e.message}>{e.message}</li>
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
        {step < STEPS.length ? (
          <button
            type="button"
            className={`btn-primary ${currentStepValid ? "" : "opacity-50"}`}
            onClick={goNext}
            title={currentStepValid ? "" : "Complete the required fields to continue"}
          >
            Next
          </button>
        ) : (
          <span className="text-xs font-semibold text-qm-accent">Estimate complete</span>
        )}
      </nav>
    </main>
  );
}
