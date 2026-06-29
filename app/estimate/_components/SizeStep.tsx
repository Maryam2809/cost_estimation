"use client";

import { useMemo, type Dispatch } from "react";
import {
  FP_TYPE_DESCRIPTIONS,
  FP_TYPE_LABELS,
  FP_WEIGHTS,
  GSC_DESCRIPTIONS,
  GSC_LABELS,
} from "@/lib/engine/constants";
import { computeAFP, computeTdi, computeUFP, computeVafFromGsc, componentFp } from "@/lib/engine/fpa";
import type { Complexity, FpType, Scenario } from "@/lib/engine/types";
import { intNum, num, uniqueId } from "@/lib/format";
import type { Action } from "@/lib/state/scenarioReducer";
import { Calc } from "./Calc";
import { TechniqueHeader } from "./TechniqueHeader";

interface Props {
  scenario: Scenario;
  dispatch: Dispatch<Action>;
}

const FP_TYPES: FpType[] = ["EI", "EO", "EQ", "ILF", "EIF"];
const COMPLEXITIES: { value: Complexity; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "avg", label: "Average" },
  { value: "high", label: "High" },
];

export function SizeStep({ scenario, dispatch }: Props) {
  const ufp = useMemo(() => computeUFP(scenario.components), [scenario.components]);
  const tdi = useMemo(() => computeTdi(scenario.gsc), [scenario.gsc]);
  const vaf = scenario.useGsc ? computeVafFromGsc(scenario.gsc) : 1;
  const afp = computeAFP(ufp, scenario.useGsc, vaf);

  const addRow = (type: FpType) => {
    dispatch({
      type: "ADD_COMPONENT",
      component: {
        id: uniqueId(),
        type,
        label: "",
        complexity: "avg",
        count: 1,
      },
    });
  };

  const ufpExpression =
    scenario.components.length === 0
      ? "0"
      : scenario.components.map((c) => `(${c.count} x ${FP_WEIGHTS[c.type][c.complexity]})`).join(" + ");

  return (
    <div>
      <TechniqueHeader
        step={2}
        title="Size the project"
        technique="Function Point Analysis"
        blurb="Function Point Analysis sizes the system by what it does. Add each function type, name the scope item, choose its complexity, and the calculator applies the standard FPA weights."
      />

      <div className="space-y-6">
        <section className="card p-6">
          <header className="mb-5">
            <h3 className="text-base font-semibold text-qm-ink">2a. Function components</h3>
            <p className="mt-1 text-sm text-slate-600">
              Use the cards to understand each function type. Add rows with the plus button on the relevant card.
            </p>
          </header>

          <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {FP_TYPES.map((type) => (
              <div
                key={type}
                className="rounded-lg border border-qm-line bg-white p-3 text-xs transition-colors hover:border-qm-accent"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-qm-ink">{type}</p>
                    <p className="mt-0.5 text-slate-600">{FP_TYPE_LABELS[type]}</p>
                  </div>
                  <button
                    type="button"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-qm-line text-base font-semibold text-qm-accent hover:border-qm-accent hover:bg-qm-soft"
                    aria-label={`Add ${FP_TYPE_LABELS[type]}`}
                    onClick={() => addRow(type)}
                  >
                    +
                  </button>
                </div>
                <p className="mt-2 min-h-12 text-slate-600">{FP_TYPE_DESCRIPTIONS[type]}</p>
                <p className="mt-2 border-t border-slate-100 pt-2 text-slate-500">
                  Low {FP_WEIGHTS[type].low} / Avg {FP_WEIGHTS[type].avg} / High {FP_WEIGHTS[type].high}
                </p>
              </div>
            ))}
          </div>

          {scenario.components.length === 0 ? (
            <p className="rounded-lg border border-dashed border-qm-line bg-slate-50 p-4 text-center text-sm text-slate-500">
              No components yet. Use the plus button on a function type card to add your first row.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-qm-line">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="table-th">Type</th>
                    <th className="table-th">Scope item</th>
                    <th className="table-th">Complexity</th>
                    <th className="table-th w-24">Count</th>
                    <th className="table-th w-20 text-right">Weight</th>
                    <th className="table-th w-16 text-right">FP</th>
                    <th className="table-th w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {scenario.components.map((component) => {
                    const weight = FP_WEIGHTS[component.type][component.complexity];
                    return (
                      <tr key={component.id} className="hover:bg-slate-50/80">
                        <td className="table-td">
                          <select
                            value={component.type}
                            className="field"
                            onChange={(event) =>
                              dispatch({
                                type: "UPDATE_COMPONENT",
                                id: component.id,
                                patch: { type: event.target.value as FpType },
                              })
                            }
                          >
                            {FP_TYPES.map((type) => (
                              <option key={type} value={type}>
                                {type}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="table-td">
                          <input
                            type="text"
                            value={component.label}
                            placeholder="e.g. Place order"
                            className="field"
                            onChange={(event) =>
                              dispatch({
                                type: "UPDATE_COMPONENT",
                                id: component.id,
                                patch: { label: event.target.value },
                              })
                            }
                          />
                        </td>
                        <td className="table-td">
                          <select
                            value={component.complexity}
                            className="field"
                            onChange={(event) =>
                              dispatch({
                                type: "UPDATE_COMPONENT",
                                id: component.id,
                                patch: { complexity: event.target.value as Complexity },
                              })
                            }
                          >
                            {COMPLEXITIES.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="table-td">
                          <input
                            type="number"
                            min={0}
                            value={component.count}
                            className="field text-right"
                            onChange={(event) =>
                              dispatch({
                                type: "UPDATE_COMPONENT",
                                id: component.id,
                                patch: { count: Math.max(0, Math.floor(Number(event.target.value) || 0)) },
                              })
                            }
                          />
                        </td>
                        <td className="table-td text-right tabular-nums text-slate-600">{weight}</td>
                        <td className="table-td text-right font-semibold tabular-nums text-qm-ink">
                          {intNum(componentFp(component))}
                        </td>
                        <td className="table-td text-right">
                          <button
                            type="button"
                            aria-label="Remove component"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600"
                            onClick={() => dispatch({ type: "REMOVE_COMPONENT", id: component.id })}
                          >
                            x
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-4">
            <Calc
              title="Unadjusted Function Points (UFP)"
              lines={[
                { label: "Formula", expression: "UFP = sum(count x weight) per component" },
                { label: "Substitute", expression: ufpExpression },
              ]}
              result={{ label: "UFP", value: intNum(ufp) }}
            />
          </div>
        </section>

        <section className="card p-6">
          <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-qm-ink">2b. Value adjustment</h3>
              <p className="mt-1 max-w-3xl text-sm text-slate-600">
                Optional system-wide complexity adjustment. Rate each factor from 0 to 5 to convert UFP into AFP using
                VAF = (TDI x 0.01) + 0.65.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 rounded-md border border-qm-line bg-white px-3 py-2 text-sm font-semibold text-qm-ink">
              <input
                type="checkbox"
                checked={scenario.useGsc}
                onChange={(event) => dispatch({ type: "TOGGLE_GSC", value: event.target.checked })}
              />
              Apply VAF
            </label>
          </header>

          {scenario.useGsc && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {GSC_LABELS.map((label, index) => (
                <div key={label} className="rounded-lg border border-qm-line bg-white p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-qm-ink">{label}</span>
                    <input
                      type="number"
                      min={0}
                      max={5}
                      value={scenario.gsc[index] ?? 0}
                      className="field w-16 text-right"
                      onChange={(event) =>
                        dispatch({
                          type: "SET_GSC",
                          index,
                          value: Math.max(0, Math.min(5, Math.floor(Number(event.target.value) || 0))),
                        })
                      }
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{GSC_DESCRIPTIONS[label]}</p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            <Calc
              title="Value Adjustment Factor (VAF)"
              lines={
                scenario.useGsc
                  ? [
                      { label: "TDI", expression: `${scenario.gsc.slice(0, GSC_LABELS.length).join(" + ")} = ${intNum(tdi)}` },
                      { label: "Formula", expression: "VAF = (TDI x 0.01) + 0.65" },
                      { label: "Substitute", expression: `(${intNum(tdi)} x 0.01) + 0.65` },
                    ]
                  : [{ label: "GSC off", expression: "VAF = 1.00, so AFP = UFP" }]
              }
              result={{ label: "VAF", value: num(vaf, 2) }}
            />

            <Calc
              title="Adjusted Function Point Count (AFP)"
              lines={[
                { label: "Formula", expression: "AFP = UFP x VAF" },
                { label: "Substitute", expression: `${intNum(ufp)} x ${num(vaf, 2)}` },
              ]}
              result={{ label: "AFP", value: num(afp, 2) }}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
