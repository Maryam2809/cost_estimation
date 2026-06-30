"use client";

import type { Dispatch } from "react";
import {
  FP_TYPE_DESCRIPTIONS,
  FP_TYPE_LABELS,
  FP_WEIGHTS,
  GSC_DESCRIPTIONS,
  GSC_LABELS,
} from "@/lib/engine/constants";
import type { Complexity, FpType, Scenario } from "@/lib/engine/types";
import { hasError, type ValidationError } from "@/lib/engine/validate";
import { intNum, uniqueId } from "@/lib/format";
import type { Action } from "@/lib/state/scenarioReducer";
import { CostInputs } from "./CostInputs";
import { NumberField } from "./NumberField";

interface Props {
  scenario: Scenario;
  dispatch: Dispatch<Action>;
  errors: ValidationError[];
}

const FP_TYPES: FpType[] = ["EI", "EO", "EQ", "ILF", "EIF"];
const COMPLEXITIES: { value: Complexity; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "avg", label: "Avg" },
  { value: "high", label: "High" },
];

export function FpaRoute({ scenario, dispatch, errors }: Props) {
  const addRow = (type: FpType) =>
    dispatch({
      type: "ADD_COMPONENT",
      component: { id: uniqueId(), type, label: "", complexity: "avg", count: 1 },
    });

  return (
    <div className="space-y-6">
      {/* Components */}
      <section className="card p-6">
        <header className="mb-4">
          <h3 className="text-base font-semibold text-qm-ink">Function components</h3>
          <p className="text-sm text-slate-600">
            Click a type below to add a row, then give it a label, classify its complexity and set how many there are.
          </p>
        </header>

        {/* Clickable type cards: the only way to add a component */}
        <div className="mb-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {FP_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => addRow(t)}
              className="group flex items-start gap-2 rounded border border-qm-line bg-white p-3 text-left transition-colors hover:border-qm-accent hover:bg-qm-soft"
            >
              <span
                aria-hidden
                className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-qm-soft text-base font-semibold leading-none text-qm-accent group-hover:bg-white"
              >
                +
              </span>
              <span className="text-xs">
                <span className="block font-semibold text-qm-ink">
                  {FP_TYPE_LABELS[t]} ({t})
                </span>
                <span className="block text-slate-600">{FP_TYPE_DESCRIPTIONS[t]}</span>
                <span className="mt-1 block text-slate-500">
                  low {FP_WEIGHTS[t].low}, avg {FP_WEIGHTS[t].avg}, high {FP_WEIGHTS[t].high}
                </span>
              </span>
            </button>
          ))}
        </div>

        {scenario.components.length === 0 ? (
          <p
            className={`rounded border border-dashed p-4 text-center text-sm ${
              hasError(errors, "components")
                ? "border-rose-300 bg-rose-50 text-rose-700"
                : "border-qm-line bg-qm-mist text-slate-500"
            }`}
          >
            No components yet. Click a type above to add your first one.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-qm-mist">
                <tr>
                  <th className="table-th">Type</th>
                  <th className="table-th">Label</th>
                  <th className="table-th">Complexity</th>
                  <th className="table-th w-24">Count</th>
                  <th className="table-th w-8" />
                </tr>
              </thead>
              <tbody>
                {scenario.components.map((c) => {
                  const labelInvalid = hasError(errors, `component:${c.id}:label`);
                  return (
                    <tr key={c.id} className="border-t border-slate-100">
                      <td className="table-td">
                        <select
                          aria-label="Type"
                          value={c.type}
                          className="field text-sm"
                          onChange={(e) =>
                            dispatch({ type: "UPDATE_COMPONENT", id: c.id, patch: { type: e.target.value as FpType } })
                          }
                        >
                          {FP_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {FP_TYPE_LABELS[t]} ({t})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="table-td">
                        <input
                          type="text"
                          value={c.label}
                          placeholder="e.g. Place order"
                          aria-invalid={labelInvalid || undefined}
                          className={`field text-sm ${labelInvalid ? "border-rose-400" : ""}`}
                          onChange={(e) =>
                            dispatch({ type: "UPDATE_COMPONENT", id: c.id, patch: { label: e.target.value } })
                          }
                        />
                      </td>
                      <td className="table-td">
                        <select
                          aria-label="Complexity"
                          value={c.complexity}
                          className="field text-sm"
                          onChange={(e) =>
                            dispatch({
                              type: "UPDATE_COMPONENT",
                              id: c.id,
                              patch: { complexity: e.target.value as Complexity },
                            })
                          }
                        >
                          {COMPLEXITIES.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="table-td">
                        <NumberField
                          value={c.count}
                          min={0}
                          integer
                          className="field text-sm text-right"
                          onChange={(v) => dispatch({ type: "UPDATE_COMPONENT", id: c.id, patch: { count: v } })}
                        />
                      </td>
                      <td className="table-td">
                        <button
                          type="button"
                          aria-label="Remove component"
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                          onClick={() => dispatch({ type: "REMOVE_COMPONENT", id: c.id })}
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-slate-500">
              {intNum(scenario.components.length)} component{scenario.components.length === 1 ? "" : "s"} added. The
              function point total and cost appear on the summary page.
            </p>
          </div>
        )}
      </section>

      {/* GSC / VAF inputs */}
      <section className="card p-6">
        <header className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-qm-ink">Value adjustment (optional)</h3>
            <p className="text-sm text-slate-600">
              Rate the 12 General System Characteristics 0 to 5 to adjust the size with a Value Adjustment Factor. Leave
              the toggle off to skip it.
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={scenario.useGsc}
              onChange={(e) => dispatch({ type: "TOGGLE_GSC", value: e.target.checked })}
            />
            <span className="font-semibold text-qm-ink">Apply VAF</span>
          </label>
        </header>

        {scenario.useGsc && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {GSC_LABELS.map((label, idx) => (
              <div key={label} className="rounded border border-qm-line bg-white p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-qm-ink">{label}</span>
                  <NumberField
                    value={scenario.gsc[idx] ?? 0}
                    min={0}
                    max={5}
                    integer
                    className="field w-16 text-right text-sm"
                    onChange={(v) => dispatch({ type: "SET_GSC", index: idx, value: v })}
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">{GSC_DESCRIPTIONS[label]}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Effort + cost inputs */}
      <section className="card p-6">
        <h3 className="text-base font-semibold text-qm-ink">Effort and cost inputs</h3>
        <p className="mt-1 text-sm text-slate-600">
          The productivity rate turns size into effort, and the hourly rate and contingency turn effort into cost.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="hoursPerFp" className="label">
              Hours per function point
            </label>
            <NumberField
              id="hoursPerFp"
              value={scenario.hoursPerFp}
              min={0}
              step={0.5}
              suffix="hrs/FP"
              invalid={hasError(errors, "hoursPerFp")}
              onChange={(v) => dispatch({ type: "SET_HOURS_PER_FP", value: v })}
            />
            <p className="mt-1 text-xs text-slate-500">A typical industry range is roughly 8 to 20 hours per FP.</p>
          </div>
        </div>

        <div className="mt-4">
          <CostInputs scenario={scenario} dispatch={dispatch} errors={errors} />
        </div>
      </section>
    </div>
  );
}
