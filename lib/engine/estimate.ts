import { applyCost } from "./cost";
import { cocomoBasic } from "./cocomo";
import { computeAFP, computeTdi, computeUFP } from "./fpa";
import { COCOMO_COEFFICIENTS, FP_WEIGHTS } from "./constants";
import type { CocomoResult, EstimateResult, FpaResult, Scenario } from "./types";

// --- Route A: Function Point Analysis ---
// Size (function points) -> effort (hours) -> cost.
export function estimateFpa(scenario: Scenario): FpaResult {
  const ufp = computeUFP(scenario.components);
  const tdi = scenario.useGsc ? computeTdi(scenario.gsc) : 0;
  const vaf = scenario.useGsc ? 0.65 + 0.01 * tdi : 1;
  const afp = computeAFP(ufp, scenario.useGsc, vaf);

  const effortHours = afp * Math.max(0, scenario.hoursPerFp);
  const cost = applyCost(effortHours, scenario.averageSalary, scenario.contingencyPct);

  return {
    technique: "fpa",
    ufp,
    tdi,
    vaf,
    afp,
    effortHours,
    baseCost: cost.baseCost,
    contingencyAmount: cost.contingencyAmount,
    finalCost: cost.finalCost,
    perComponentFp: scenario.components.map((cmp) => {
      const weight = FP_WEIGHTS[cmp.type][cmp.complexity];
      return {
        id: cmp.id,
        label: cmp.label,
        type: cmp.type,
        complexity: cmp.complexity,
        count: cmp.count,
        weight,
        fp: weight * Math.max(0, Math.floor(cmp.count)),
      };
    }),
  };
}

// --- Route B: COCOMO ---
// KLOC (entered directly) -> effort + development time -> people -> cost.
export function estimateCocomo(scenario: Scenario): CocomoResult {
  const out = cocomoBasic(scenario.kloc, scenario.cocomoMode, scenario.costDrivers);
  const finalCost = out.peopleRequired * Math.max(0, scenario.averageSalary);

  const { a, b, c, d } = COCOMO_COEFFICIENTS[scenario.cocomoMode];

  return {
    technique: "cocomo",
    kloc: Math.max(0, scenario.kloc),
    mode: scenario.cocomoMode,
    a,
    b,
    c,
    d,
    eaf: out.eaf,
    effortPersonMonths: out.effortPersonMonths,
    scheduleMonths: out.scheduleMonths,
    peopleRequired: out.peopleRequired,
    finalCost,
  };
}

// Dispatcher: run whichever technique the scenario selected.
export function estimate(scenario: Scenario): EstimateResult {
  switch (scenario.technique) {
    case "fpa":
      return estimateFpa(scenario);
    case "cocomo":
      return estimateCocomo(scenario);
  }
}
