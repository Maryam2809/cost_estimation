import { cocomoBasic } from "./cocomo";
import { applyCost } from "./cost";
import { afpToKloc } from "./convert";
import { computeAFP, computeTdi, computeUFP, computeVafFromGsc, componentFp } from "./fpa";
import { pertRange } from "./pert";
import { simpleEffort } from "./simple";
import type { EffortMethod, EstimateResponse, EstimateResult, Scenario } from "./types";

function runForMethod(scenario: Scenario, method: EffortMethod): EstimateResult {
  const sizeUFP = computeUFP(scenario.components);
  const tdi = scenario.useGsc ? computeTdi(scenario.gsc) : 0;
  const vaf = scenario.useGsc ? computeVafFromGsc(scenario.gsc) : 1;
  const sizeAFP = computeAFP(sizeUFP, scenario.useGsc, vaf);

  const klocComputed = afpToKloc(sizeAFP, scenario.locPerFp);
  const klocOverridden =
    typeof scenario.klocOverride === "number" &&
    Number.isFinite(scenario.klocOverride) &&
    scenario.klocOverride >= 0;
  const klocUsed = klocOverridden ? (scenario.klocOverride as number) : klocComputed;

  let effortHours = 0;
  let effortPersonMonths = 0;
  let scheduleMonths: number | null = null;

  if (method === "simple") {
    const out = simpleEffort(sizeAFP, scenario.hoursPerFp, scenario.hoursPerPM);
    effortHours = out.effortHours;
    effortPersonMonths = out.effortPersonMonths;
  } else {
    const out = cocomoBasic(klocUsed, method);
    effortPersonMonths = out.effortPersonMonths;
    effortHours = effortPersonMonths * scenario.hoursPerPM;
    scheduleMonths = out.scheduleMonths;
  }

  const cost = applyCost(effortHours, scenario.hourlyRate, scenario.contingencyPct);
  const range = pertRange(cost.finalCost, scenario.optimisticPct, scenario.pessimisticPct);

  return {
    method,
    sizeUFP,
    tdi,
    vaf,
    sizeAFP,
    klocComputed,
    klocUsed,
    klocOverridden,
    effortHours,
    effortPersonMonths,
    scheduleMonths,
    baseCost: cost.baseCost,
    finalCost: cost.finalCost,
    range,
    breakdown: {
      perComponentFp: scenario.components.map((c) => ({
        id: c.id,
        label: c.label,
        type: c.type,
        complexity: c.complexity,
        count: c.count,
        fp: componentFp(c),
      })),
      contingencyAmount: cost.contingencyAmount,
    },
  };
}

export function estimate(scenario: Scenario): EstimateResponse {
  const cocomoMethod: EffortMethod =
    scenario.effortMethod === "simple" ? "organic" : scenario.effortMethod;
  return {
    cocomo: runForMethod(scenario, cocomoMethod),
    simple: runForMethod(scenario, "simple"),
  };
}
