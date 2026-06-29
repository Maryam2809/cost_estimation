"use client";

import { useMemo } from "react";
import { COCOMO_COEFFICIENTS, COCOMO_MODE_LABELS, FP_WEIGHTS } from "@/lib/engine/constants";
import { estimate } from "@/lib/engine/estimate";
import type { CocomoMode, Scenario } from "@/lib/engine/types";
import { gbp, intNum, num } from "@/lib/format";
import { Calc } from "./Calc";
import { RangeBar } from "./RangeBar";
import { TechniqueHeader } from "./TechniqueHeader";

interface Props {
  scenario: Scenario;
}

export function SummaryStep({ scenario }: Props) {
  const result = useMemo(() => estimate(scenario), [scenario]);
  const c = result.cocomo;
  const mode: CocomoMode = scenario.effortMethod === "simple" ? "organic" : (scenario.effortMethod as CocomoMode);
  const coeff = COCOMO_COEFFICIENTS[mode];

  return (
    <div className="space-y-6 print:space-y-3">
      <TechniqueHeader
        step={5}
        title="Summary — how the cost was reached"
        blurb="Every input and every formula that contributed to the final price, in order. Use the browser's print dialog to export to PDF."
      />

      {/* Headline */}
      <section className="card p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Estimated cost (PERT range)</p>
        <h3 className="mt-1 text-3xl font-semibold text-qm-ink">
          {gbp(c.range.low)} <span className="text-slate-400">→</span> {gbp(c.range.high)}
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Most likely <strong className="text-qm-ink">{gbp(c.range.mostLikely)}</strong> · expected{" "}
          <strong className="text-qm-ink">{gbp(c.range.expected)}</strong> · SD {gbp(c.range.sd)}
        </p>
        <div className="mt-4">
          <RangeBar
            low={c.range.low}
            mostLikely={c.range.mostLikely}
            high={c.range.high}
            expected={c.range.expected}
          />
        </div>
      </section>

      {/* Scope recap */}
      <section className="card p-6">
        <h3 className="text-base font-semibold text-qm-ink">1. Scope</h3>
        {scenario.name && <p className="mt-1 text-sm font-medium text-slate-700">{scenario.name}</p>}
        <p className="mt-2 whitespace-pre-line text-sm text-slate-600">
          {scenario.description || <em className="text-slate-400">No description provided.</em>}
        </p>
      </section>

      {/* FPA chain */}
      <section className="card p-6">
        <h3 className="text-base font-semibold text-qm-ink">2. Size — Function Point Analysis</h3>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">Type</th>
                <th className="table-th">Label</th>
                <th className="table-th">Complexity</th>
                <th className="table-th text-right">Count</th>
                <th className="table-th text-right">Weight</th>
                <th className="table-th text-right">FP</th>
              </tr>
            </thead>
            <tbody>
              {c.breakdown.perComponentFp.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="table-td">{row.type}</td>
                  <td className="table-td">{row.label || <em className="text-slate-400">(unnamed)</em>}</td>
                  <td className="table-td capitalize">{row.complexity}</td>
                  <td className="table-td text-right tabular-nums">{intNum(row.count)}</td>
                  <td className="table-td text-right tabular-nums">{FP_WEIGHTS[row.type][row.complexity]}</td>
                  <td className="table-td text-right font-semibold tabular-nums text-qm-ink">{intNum(row.fp)}</td>
                </tr>
              ))}
              {c.breakdown.perComponentFp.length === 0 && (
                <tr>
                  <td className="table-td text-center text-slate-400" colSpan={6}>
                    No components.
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50">
                <td className="table-td font-semibold" colSpan={5}>
                  UFP
                </td>
                <td className="table-td text-right font-semibold tabular-nums text-qm-ink">{intNum(c.sizeUFP)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {scenario.useGsc ? (
            <Calc
              title="VAF (12-factor GSC)"
              lines={[
                { label: "TDI", expression: `${scenario.gsc.join(" + ")} = ${intNum(c.tdi)}` },
                { label: "Formula", expression: "VAF = (TDI × 0.01) + 0.65" },
                { label: "Substitute", expression: `(${intNum(c.tdi)} × 0.01) + 0.65` },
              ]}
              result={{ label: "VAF", value: num(c.vaf, 2) }}
            />
          ) : (
            <Calc
              title="VAF"
              lines={[{ label: "GSC", expression: "Not applied (VAF = 1.00)" }]}
              result={{ label: "VAF", value: "1.00" }}
            />
          )}

          <Calc
            title="AFP"
            lines={[
              { label: "Formula", expression: "AFP = UFP × VAF" },
              { label: "Substitute", expression: `${intNum(c.sizeUFP)} × ${num(c.vaf, 2)}` },
            ]}
            result={{ label: "AFP", value: num(c.sizeAFP, 2) }}
          />
        </div>
      </section>

      {/* COCOMO chain */}
      <section className="card p-6">
        <h3 className="text-base font-semibold text-qm-ink">3. Effort — COCOMO Basic</h3>

        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          <Calc
            title="KLOC"
            lines={[
              { label: "Formula", expression: "KLOC = (AFP × LOC/FP) / 1,000" },
              {
                label: "Substitute",
                expression: `(${num(c.sizeAFP, 2)} × ${scenario.locPerFp} [${scenario.language}]) / 1000`,
              },
            ]}
            result={{ label: "KLOC", value: num(c.klocUsed, 3) }}
            note={c.klocOverridden ? `Override used. Computed value was ${num(c.klocComputed, 3)}.` : undefined}
          />

          <Calc
            title={`Effort — COCOMO ${COCOMO_MODE_LABELS[mode]}`}
            lines={[
              { label: "Formula", expression: "E = a × KLOC^b" },
              { label: "Substitute", expression: `${coeff.a} × ${num(c.klocUsed, 3)}^${coeff.b}` },
            ]}
            result={{ label: "Effort", value: `${num(c.effortPersonMonths, 2)} PM` }}
          />

          <Calc
            title="Hours"
            lines={[
              { label: "Formula", expression: "Hours = E × hoursPerPM" },
              { label: "Substitute", expression: `${num(c.effortPersonMonths, 2)} × ${scenario.hoursPerPM}` },
            ]}
            result={{ label: "Hours", value: intNum(c.effortHours) }}
          />

          {c.scheduleMonths !== null && (
            <Calc
              title="Schedule"
              lines={[
                { label: "Formula", expression: "T = 2.5 × E^c" },
                { label: "Substitute", expression: `2.5 × ${num(c.effortPersonMonths, 2)}^${coeff.c}` },
              ]}
              result={{ label: "T", value: `${num(c.scheduleMonths, 2)} months` }}
            />
          )}
        </div>
      </section>

      {/* Cost + PERT chain */}
      <section className="card p-6">
        <h3 className="text-base font-semibold text-qm-ink">4. Cost &amp; risk — PERT three-point</h3>

        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          <Calc
            title="Base cost"
            lines={[
              { label: "Formula", expression: "Base = hours × hourly rate" },
              { label: "Substitute", expression: `${intNum(c.effortHours)} × £${num(scenario.hourlyRate, 2)}` },
            ]}
            result={{ label: "Base", value: gbp(c.baseCost) }}
          />

          <Calc
            title="Final cost (M)"
            lines={[
              { label: "Formula", expression: "Final = Base × (1 + contingency / 100)" },
              { label: "Substitute", expression: `${gbp(c.baseCost)} × (1 + ${scenario.contingencyPct} / 100)` },
            ]}
            result={{ label: "Final (M)", value: gbp(c.finalCost) }}
            note={`Contingency added: ${gbp(c.breakdown.contingencyAmount)}.`}
          />

          <Calc
            title="PERT bounds"
            lines={[
              {
                label: "O",
                expression: `M × (1 + ${num(scenario.optimisticPct, 0)} / 100) = ${gbp(c.range.low)}`,
              },
              {
                label: "P",
                expression: `M × (1 + ${num(scenario.pessimisticPct, 0)} / 100) = ${gbp(c.range.high)}`,
              },
            ]}
          />

          <Calc
            title="PERT expected and SD"
            lines={[
              { label: "Expected", expression: "(O + 4M + P) / 6" },
              { label: "SD", expression: "(P − O) / 6" },
            ]}
            result={{ label: "Expected ± SD", value: `${gbp(c.range.expected)}  ±  ${gbp(c.range.sd)}` }}
          />
        </div>
      </section>

      {/* Assumptions */}
      <section className="card p-6">
        <h3 className="text-base font-semibold text-qm-ink">5. Assumptions &amp; risks</h3>
        {scenario.assumptions.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">None recorded.</p>
        ) : (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {scenario.assumptions.map((a, i) => (
              <li key={i}>{a || <em className="text-slate-400">(empty)</em>}</li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex justify-end print:hidden">
        <button type="button" className="btn-primary" onClick={() => window.print()}>
          Print / Export PDF
        </button>
      </div>
    </div>
  );
}
