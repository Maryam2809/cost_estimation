"use client";

import { useMemo, type Dispatch } from "react";
import { COCOMO_COEFFICIENTS } from "@/lib/engine/constants";
import { cocomoBasic } from "@/lib/engine/cocomo";
import { afpToKloc } from "@/lib/engine/convert";
import { applyCost } from "@/lib/engine/cost";
import { computeAFP, computeUFP, computeVafFromGsc } from "@/lib/engine/fpa";
import { pertRange } from "@/lib/engine/pert";
import type { CocomoMode, Scenario } from "@/lib/engine/types";
import { gbp, intNum, num, pct } from "@/lib/format";
import type { Action } from "@/lib/state/scenarioReducer";
import { Calc } from "./Calc";
import { TechniqueHeader } from "./TechniqueHeader";

interface Props {
  scenario: Scenario;
  dispatch: Dispatch<Action>;
}

export function CostRiskStep({ scenario, dispatch }: Props) {
  const numbers = useMemo(() => {
    const ufp = computeUFP(scenario.components);
    const vaf = scenario.useGsc ? computeVafFromGsc(scenario.gsc) : 1;
    const afp = computeAFP(ufp, scenario.useGsc, vaf);
    const klocComputed = afpToKloc(afp, scenario.locPerFp);
    const klocUsed = scenario.klocOverride !== undefined ? scenario.klocOverride : klocComputed;
    const mode: CocomoMode =
      scenario.effortMethod === "simple" ? "organic" : (scenario.effortMethod as CocomoMode);
    const cocomo = cocomoBasic(klocUsed, mode);
    const hours = cocomo.effortPersonMonths * scenario.hoursPerPM;
    const cost = applyCost(hours, scenario.hourlyRate, scenario.contingencyPct);
    const range = pertRange(cost.finalCost, scenario.optimisticPct, scenario.pessimisticPct);
    return { ufp, vaf, afp, klocUsed, mode, cocomo, hours, cost, range };
  }, [scenario]);

  const { hours, cost, range } = numbers;

  return (
    <div>
      <TechniqueHeader
        step={4}
        title="Cost & risk — money, contingency and a three-point range"
        technique="PERT three-point"
        blurb="Effort in hours becomes a base cost by multiplying by an hourly rate. We add contingency to account for unknowns, then wrap the most-likely figure in a PERT three-point range so the answer is a band, not a single number."
      />

      <div className="space-y-6">
        <section className="card p-6">
          <h3 className="text-base font-semibold text-qm-ink">4a. Hourly rate &amp; base cost</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="rate" className="label">
                Loaded hourly rate (£)
              </label>
              <input
                id="rate"
                type="number"
                min={0}
                step="0.5"
                className="field"
                value={scenario.hourlyRate}
                onChange={(e) =>
                  dispatch({ type: "SET_HOURLY_RATE", value: Math.max(0, Number(e.target.value) || 0) })
                }
              />
              <p className="mt-1 text-xs text-slate-500">Fully-loaded — wages plus overhead, benefits, etc.</p>
            </div>
            <div>
              <label htmlFor="hours-per-pm" className="label">
                Hours per person-month
              </label>
              <input
                id="hours-per-pm"
                type="number"
                min={1}
                className="field"
                value={scenario.hoursPerPM}
                onChange={(e) =>
                  dispatch({ type: "SET_HOURS_PER_PM", value: Math.max(1, Number(e.target.value) || 1) })
                }
              />
              <p className="mt-1 text-xs text-slate-500">Default 152 (~38 hr/wk × 4).</p>
            </div>
          </div>

          <div className="mt-4">
            <Calc
              title="Base cost"
              lines={[
                { label: "Formula", expression: "Base cost = hours × hourly rate" },
                { label: "Substitute", expression: `${intNum(hours)} × £${num(scenario.hourlyRate, 2)}` },
              ]}
              result={{ label: "Base cost", value: gbp(cost.baseCost) }}
            />
          </div>
        </section>

        <section className="card p-6">
          <h3 className="text-base font-semibold text-qm-ink">4b. Contingency</h3>
          <p className="mt-1 text-sm text-slate-600">
            A buffer added to the base cost to cover risks you have flagged but cannot fully quantify. The Week 5
            material treats missing contingency as a classic estimation failure.
          </p>

          <div className="mt-4 max-w-sm">
            <label htmlFor="contingency" className="label">
              Contingency %
            </label>
            <input
              id="contingency"
              type="number"
              min={0}
              max={100}
              className="field"
              value={scenario.contingencyPct}
              onChange={(e) =>
                dispatch({
                  type: "SET_CONTINGENCY_PCT",
                  value: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                })
              }
            />
          </div>

          <div className="mt-4">
            <Calc
              title="Final cost (most-likely, M)"
              lines={[
                { label: "Formula", expression: "Final = Base × (1 + contingency / 100)" },
                {
                  label: "Substitute",
                  expression: `${gbp(cost.baseCost)} × (1 + ${num(scenario.contingencyPct, 0)} / 100)`,
                },
              ]}
              result={{ label: "Final cost (M)", value: gbp(cost.finalCost) }}
              note={`Contingency added: ${gbp(cost.contingencyAmount)}.`}
            />
          </div>
        </section>

        <section className="card p-6">
          <h3 className="text-base font-semibold text-qm-ink">4c. Three-point range (PERT)</h3>
          <p className="mt-1 text-sm text-slate-600">
            Asymmetric bounds. Defaults of −15% / +40% reflect that overruns tend to be larger than underruns.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="optimistic" className="label">
                Optimistic % (≤ 0)
              </label>
              <input
                id="optimistic"
                type="number"
                max={0}
                className="field"
                value={scenario.optimisticPct}
                onChange={(e) =>
                  dispatch({ type: "SET_OPTIMISTIC_PCT", value: Math.min(0, Number(e.target.value) || 0) })
                }
              />
            </div>
            <div>
              <label htmlFor="pessimistic" className="label">
                Pessimistic % (≥ 0)
              </label>
              <input
                id="pessimistic"
                type="number"
                min={0}
                className="field"
                value={scenario.pessimisticPct}
                onChange={(e) =>
                  dispatch({ type: "SET_PESSIMISTIC_PCT", value: Math.max(0, Number(e.target.value) || 0) })
                }
              />
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <Calc
              title="Optimistic (O) and Pessimistic (P)"
              lines={[
                {
                  label: "O",
                  expression: `M × (1 + ${num(scenario.optimisticPct, 0)} / 100) = ${gbp(range.low)}`,
                },
                {
                  label: "P",
                  expression: `M × (1 + ${num(scenario.pessimisticPct, 0)} / 100) = ${gbp(range.high)}`,
                },
              ]}
              note={`O = ${pct(scenario.optimisticPct)}, P = ${pct(scenario.pessimisticPct)} of M.`}
            />
            <Calc
              title="Expected and Standard Deviation"
              lines={[
                { label: "Expected", expression: "(O + 4M + P) / 6" },
                {
                  label: "Substitute",
                  expression: `(${gbp(range.low)} + 4 × ${gbp(range.mostLikely)} + ${gbp(range.high)}) / 6`,
                },
                { label: "SD", expression: `(P − O) / 6 = (${gbp(range.high)} − ${gbp(range.low)}) / 6` },
              ]}
              result={{ label: "Expected ± SD", value: `${gbp(range.expected)}  ±  ${gbp(range.sd)}` }}
            />
          </div>
        </section>

        <section className="card p-6">
          <header className="mb-3 flex items-baseline justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-qm-ink">4d. Assumptions &amp; risks (optional)</h3>
              <p className="text-sm text-slate-600">
                Each row is something the panel can check the estimate against. Encourage one bullet per real risk.
              </p>
            </div>
            <button
              type="button"
              className="btn-secondary text-xs"
              onClick={() => dispatch({ type: "ADD_ASSUMPTION", value: "" })}
            >
              + Add row
            </button>
          </header>

          {scenario.assumptions.length === 0 ? (
            <p className="rounded border border-dashed border-slate-300 bg-slate-50 p-3 text-center text-sm text-slate-500">
              No assumptions yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {scenario.assumptions.map((a, idx) => (
                <li key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={a}
                    placeholder="e.g. Payment gateway integration is unproven internally."
                    className="field text-sm"
                    onChange={(e) => dispatch({ type: "UPDATE_ASSUMPTION", index: idx, value: e.target.value })}
                  />
                  <button
                    type="button"
                    aria-label="Remove"
                    className="rounded p-2 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                    onClick={() => dispatch({ type: "REMOVE_ASSUMPTION", index: idx })}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
