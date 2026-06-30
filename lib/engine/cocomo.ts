import { COCOMO_COEFFICIENTS } from "./constants";
import { DEFAULT_COST_DRIVERS } from "./constants";
import type { CocomoCostDriverKey, CocomoMode } from "./types";

export interface CocomoOutput {
  eaf: number;
  effortPersonMonths: number;
  scheduleMonths: number;
  peopleRequired: number;
}

export function computeEaf(costDrivers: Partial<Record<CocomoCostDriverKey, number>> = DEFAULT_COST_DRIVERS): number {
  return (Object.keys(DEFAULT_COST_DRIVERS) as CocomoCostDriverKey[]).reduce((product, key) => {
    const value = costDrivers[key];
    const multiplier = typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 1;
    return product * multiplier;
  }, 1);
}

export function cocomoBasic(
  kloc: number,
  mode: CocomoMode,
  costDrivers: Partial<Record<CocomoCostDriverKey, number>> = DEFAULT_COST_DRIVERS,
): CocomoOutput {
  const { a, b, c, d } = COCOMO_COEFFICIENTS[mode];
  const safeKloc = Math.max(0, kloc);
  const eaf = mode === "intermediate" ? computeEaf(costDrivers) : 1;
  const effort = a * Math.pow(safeKloc, b) * eaf;
  const schedule = c * Math.pow(effort, d);
  const peopleRequired = schedule > 0 ? effort / schedule : 0;
  return { eaf, effortPersonMonths: effort, scheduleMonths: schedule, peopleRequired };
}
