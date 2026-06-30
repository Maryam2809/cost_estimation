export type FpType = "EI" | "EO" | "EQ" | "ILF" | "EIF";
export type Complexity = "low" | "avg" | "high";
export type CocomoMode = "basic" | "intermediate";
export type CocomoCostDriverKey =
  | "reliability"
  | "database"
  | "complexity"
  | "performance"
  | "analystCapability"
  | "programmerCapability"
  | "experience"
  | "tools";

// The estimation techniques. Each is a self-contained route; the user
// picks exactly one. They are NOT chained together.
export type Technique = "fpa" | "cocomo";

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
  technique: Technique;

  // --- FPA route inputs ---
  components: FpaComponent[];
  useGsc: boolean;
  gsc: number[]; // length GSC_COUNT, each 0..5
  hoursPerFp: number; // productivity: hours of effort per function point

  // --- COCOMO route inputs ---
  kloc: number; // thousands of lines of code, entered directly
  cocomoMode: CocomoMode;
  costDrivers: Record<CocomoCostDriverKey, number>; // multipliers used for intermediate EAF

  // --- shared cost inputs ---
  averageSalary: number;
  contingencyPct: number; // applied by FPA and COCOMO routes
}

// --- Result types (discriminated union on `technique`) ---

export interface FpaResult {
  technique: "fpa";
  ufp: number;
  tdi: number;
  vaf: number;
  afp: number;
  effortHours: number;
  baseCost: number;
  contingencyAmount: number;
  finalCost: number;
  perComponentFp: {
    id: string;
    label: string;
    type: FpType;
    complexity: Complexity;
    count: number;
    weight: number;
    fp: number;
  }[];
}

export interface CocomoResult {
  technique: "cocomo";
  kloc: number;
  mode: CocomoMode;
  a: number;
  b: number;
  c: number;
  d: number;
  eaf: number;
  effortPersonMonths: number;
  scheduleMonths: number;
  peopleRequired: number;
  finalCost: number;
}

export type EstimateResult = FpaResult | CocomoResult;
