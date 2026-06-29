import { COCOMO_COEFFICIENTS } from "./constants";
import type { CocomoMode } from "./types";

export interface CocomoOutput {
  effortPersonMonths: number;
  scheduleMonths: number;
}

export function cocomoBasic(kloc: number, mode: CocomoMode): CocomoOutput {
  const { a, b, c } = COCOMO_COEFFICIENTS[mode];
  const safeKloc = Math.max(0, kloc);
  const effort = a * Math.pow(safeKloc, b);
  const schedule = 2.5 * Math.pow(effort, c);
  return { effortPersonMonths: effort, scheduleMonths: schedule };
}
