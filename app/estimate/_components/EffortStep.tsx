"use client";

import { useMemo, type Dispatch } from "react";
import { COCOMO_COEFFICIENTS, COCOMO_MODE_LABELS, LANGUAGE_LOC_PER_FP } from "@/lib/engine/constants";
import { cocomoBasic } from "@/lib/engine/cocomo";
import { afpToKloc } from "@/lib/engine/convert";
import { computeAFP, computeUFP, computeVafFromGsc } from "@/lib/engine/fpa";
import type { CocomoMode, Scenario } from "@/lib/engine/types";
import { intNum, num } from "@/lib/format";
import type { Action } from "@/lib/state/scenarioReducer";
import { Calc } from "./Calc";
import { TechniqueHeader } from "./TechniqueHeader";

interface Props {
  scenario: Scenario;
  dispatch: Dispatch<Action>;
}

const MODES: CocomoMode[] = ["organic", "semi", "embedded"];

export function EffortStep({ scenario, dispatch }: Props) {
  const ufp = useMemo(() => computeUFP(scenario.components), [scenario.components]);
  const vaf = scenario.useGsc ? computeVafFromGsc(scenario.gsc) : 1;
  const afp = computeAFP(ufp, scenario.useGsc, vaf);
  const klocComputed = afpToKloc(afp, scenario.locPerFp);
  const klocOverridden = scenario.klocOverride !== undefined;
  const klocUsed = klocOverridden ? (scenario.klocOverride as number) : klocComputed;

  const mode: CocomoMode =
    scenario.effortMethod === "simple" ? "organic" : (scenario.effortMethod as CocomoMode);
  const coeff = COCOMO_COEFFICIENTS[mode];
  const cocomo = cocomoBasic(klocUsed, mode);
  const effortHours = cocomo.effortPersonMonths * scenario.hoursPerPM;

  return (
    <div>
      <TechniqueHeader
        step={3}
        title="Estimate effort — COCOMO Basic"
        technique="COCOMO"
        blurb="COCOMO converts a size in thousands of lines of code (KLOC) into effort in person-months. The exponent above 1 captures that larger projects scale worse than linearly. We convert your AFP into KLOC using a language ratio, then plug it into the COCOMO formula."
      />

      <div className="space-y-6">
        {/* Language + KLOC */}
        <section className="card p-6">
          <h3 className="text-base font-semibold text-qm-ink">3a. Language to KLOC</h3>
          <p className="mt-1 text-sm text-slate-600">
            Function points are language-agnostic. To feed COCOMO we need KLOC, so we multiply AFP by a per-language
            ratio (backfiring) and divide by 1,000.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="language" className="label">
                Implementation language
              </label>
              <select
                id="language"
                className="field"
                value={scenario.language}
                onChange={(e) => {
                  const lang = LANGUAGE_LOC_PER_FP.find((l) => l.language === e.target.value);
                  if (lang) dispatch({ type: "SET_LANGUAGE", language: lang.language, locPerFp: lang.locPerFp });
                }}
              >
                {LANGUAGE_LOC_PER_FP.map((l) => (
                  <option key={l.language} value={l.language}>
                    {l.language} ({l.locPerFp} LOC/FP)
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-500">
                Industry backfiring averages. Smaller LOC/FP means the language expresses more per line, so the same FP
                count produces less code.
              </p>
            </div>

            <div>
              <label htmlFor="kloc" className="label">
                KLOC used by COCOMO
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="kloc"
                  type="number"
                  min={0}
                  step="0.01"
                  className="field"
                  value={klocOverridden ? (scenario.klocOverride as number) : Number(klocComputed.toFixed(3))}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (Number.isFinite(val)) dispatch({ type: "SET_KLOC_OVERRIDE", value: val });
                  }}
                />
                {klocOverridden && (
                  <button
                    type="button"
                    className="btn-ghost text-xs"
                    onClick={() => dispatch({ type: "SET_KLOC_OVERRIDE", value: undefined })}
                  >
                    Reset to computed
                  </button>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {klocOverridden
                  ? "You have overridden the FP-derived KLOC. The computed value is shown below for reference."
                  : "Auto-computed from AFP × LOC/FP. Edit if you have a better figure."}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <Calc
              title="KLOC from Function Points"
              lines={[
                { label: "Formula", expression: "KLOC = (AFP × LOC/FP) / 1,000" },
                { label: "Substitute", expression: `(${num(afp, 2)} × ${scenario.locPerFp}) / 1000` },
              ]}
              result={{ label: "KLOC (computed)", value: num(klocComputed, 3) }}
              note={klocOverridden ? `Override in use: ${num(klocUsed, 3)} KLOC.` : undefined}
            />
          </div>
        </section>

        {/* COCOMO mode */}
        <section className="card p-6">
          <h3 className="text-base font-semibold text-qm-ink">3b. COCOMO mode</h3>
          <p className="mt-1 text-sm text-slate-600">
            Boehm&apos;s 1981 model has three modes. Each gives a different pair of coefficients <code>(a, b)</code> for{" "}
            <code>E = a × KLOC^b</code>.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {MODES.map((m) => {
              const active = mode === m;
              const c = COCOMO_COEFFICIENTS[m];
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => dispatch({ type: "SET_COCOMO_MODE", mode: m })}
                  className={`rounded-lg border p-4 text-left transition-colors ${
                    active ? "border-qm-accent bg-qm-soft" : "border-qm-line bg-white hover:border-qm-accent"
                  }`}
                >
                  <div className="text-sm font-semibold text-qm-ink">{COCOMO_MODE_LABELS[m]}</div>
                  <div className="mt-2 font-mono text-xs text-slate-600">
                    a = {c.a}, b = {c.b}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 space-y-3">
            <Calc
              title="Effort (person-months)"
              lines={[
                { label: "Formula", expression: "E = a × KLOC^b" },
                { label: "Substitute", expression: `${coeff.a} × ${num(klocUsed, 3)}^${coeff.b}` },
              ]}
              result={{ label: "Effort", value: `${num(cocomo.effortPersonMonths, 2)} person-months` }}
              note={`${COCOMO_MODE_LABELS[mode]} coefficients.`}
            />

            <Calc
              title="Effort (hours)"
              lines={[
                { label: "Formula", expression: "Hours = E × hoursPerPM" },
                { label: "Substitute", expression: `${num(cocomo.effortPersonMonths, 2)} × ${scenario.hoursPerPM}` },
              ]}
              result={{ label: "Effort", value: `${intNum(effortHours)} hours` }}
              note="hoursPerPM defaults to 152 (≈ 38 hrs/week × 4 weeks)."
            />

            <Calc
              title="Schedule (months)"
              lines={[
                { label: "Formula", expression: "T = 2.5 × E^c" },
                { label: "Substitute", expression: `2.5 × ${num(cocomo.effortPersonMonths, 2)}^${coeff.c}` },
              ]}
              result={{ label: "Schedule", value: `${num(cocomo.scheduleMonths, 2)} months` }}
              note="Indicative duration if the team is sized appropriately."
            />
          </div>
        </section>
      </div>
    </div>
  );
}
