export type FpType = "EI" | "EO" | "EQ" | "ILF" | "EIF";
export type Complexity = "low" | "avg" | "high";
export type CocomoMode = "organic" | "semi" | "embedded";
export type EffortMethod = CocomoMode | "simple";

export interface FpaComponent {
  id: string;
  type: FpType;
  label: string;
  complexity: Complexity;
  count: number;
}

export interface Scenario {
  id: string;
  name: string;
  description: string;
  source: "manual" | "ai";
  sourceDescription?: string;

  components: FpaComponent[];
  useGsc: boolean;
  gsc: number[];

  language: string;
  locPerFp: number;
  // If set, overrides the FP-derived KLOC at the COCOMO step.
  klocOverride?: number;

  effortMethod: EffortMethod;
  hoursPerFp: number;
  hoursPerPM: number;

  hourlyRate: number;
  contingencyPct: number;
  optimisticPct: number;
  pessimisticPct: number;

  assumptions: string[];
}

export interface EstimateResult {
  method: EffortMethod;
  sizeUFP: number;
  tdi: number;
  vaf: number;
  sizeAFP: number;
  klocComputed: number;
  klocUsed: number;
  klocOverridden: boolean;
  effortHours: number;
  effortPersonMonths: number;
  scheduleMonths: number | null;
  baseCost: number;
  finalCost: number;
  range: {
    low: number;
    mostLikely: number;
    high: number;
    expected: number;
    sd: number;
  };
  breakdown: {
    perComponentFp: { id: string; label: string; type: FpType; complexity: Complexity; count: number; fp: number }[];
    contingencyAmount: number;
  };
}

export interface EstimateResponse {
  cocomo: EstimateResult;
  simple: EstimateResult;
}
