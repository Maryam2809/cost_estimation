export interface CostOutput {
  baseCost: number;
  finalCost: number;
  contingencyAmount: number;
}

export function applyCost(effortHours: number, hourlyRate: number, contingencyPct: number): CostOutput {
  const safeHours = Math.max(0, effortHours);
  const safeRate = Math.max(0, hourlyRate);
  const safeContingency = Math.max(0, contingencyPct);
  const baseCost = safeHours * safeRate;
  const contingencyAmount = baseCost * (safeContingency / 100);
  const finalCost = baseCost + contingencyAmount;
  return { baseCost, contingencyAmount, finalCost };
}
