import { FP_WEIGHTS, GSC_COUNT } from "./constants";
import type { FpaComponent } from "./types";

export function componentFp(component: FpaComponent): number {
  const weight = FP_WEIGHTS[component.type][component.complexity];
  return weight * Math.max(0, Math.floor(component.count));
}

export function computeUFP(components: FpaComponent[]): number {
  return components.reduce((sum, c) => sum + componentFp(c), 0);
}

// VAF formula: VAF = (TDI x 0.01) + 0.65
// With 12 GSCs each rated 0..5, TDI in [0, 60] => VAF in [0.65, 1.25].
// Clamp at the 14-GSC range to be tolerant of either variant.
export function clampVaf(vaf: number): number {
  if (Number.isNaN(vaf)) return 1;
  if (vaf < 0.65) return 0.65;
  if (vaf > 1.35) return 1.35;
  return vaf;
}

export function computeTdi(gsc: number[]): number {
  return gsc.slice(0, GSC_COUNT).reduce((sum, rating) => {
    const safe = Number.isFinite(rating) ? Math.min(5, Math.max(0, Math.round(rating))) : 0;
    return sum + safe;
  }, 0);
}

export function computeVafFromGsc(gsc: number[]): number {
  return clampVaf(0.65 + 0.01 * computeTdi(gsc));
}

export function computeAFP(ufp: number, useGsc: boolean, vaf: number): number {
  return useGsc ? ufp * clampVaf(vaf) : ufp;
}
