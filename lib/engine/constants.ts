import type { CocomoCostDriverKey, Complexity, CocomoMode, FpType, Technique } from "./types";

export const FP_WEIGHTS: Record<FpType, Record<Complexity, number>> = {
  EI: { low: 3, avg: 4, high: 6 },
  EO: { low: 4, avg: 5, high: 7 },
  EQ: { low: 3, avg: 4, high: 6 },
  ILF: { low: 7, avg: 10, high: 15 },
  EIF: { low: 5, avg: 7, high: 10 },
};

export const FP_TYPE_LABELS: Record<FpType, string> = {
  EI: "External Input",
  EO: "External Output",
  EQ: "External Inquiry",
  ILF: "Internal Logical File",
  EIF: "External Interface File",
};

export const FP_TYPE_DESCRIPTIONS: Record<FpType, string> = {
  EI: "An action that enters or changes data, such as placing an order or creating an account.",
  EO: "Processed or derived data sent out, such as a sales report or a computed summary.",
  EQ: "A simple retrieve and display with no real processing, such as a search or a status lookup.",
  ILF: "Data the system stores and maintains itself, such as a product catalogue.",
  EIF: "Data owned by another system that this one only references, such as an inventory feed.",
};

export const COCOMO_COEFFICIENTS: Record<CocomoMode, { a: number; b: number; c: number; d: number }> = {
  basic: { a: 2.4, b: 1.05, c: 2.5, d: 0.38 },
  intermediate: { a: 3.0, b: 1.12, c: 2.5, d: 0.35 },
};

export const COCOMO_MODE_LABELS: Record<CocomoMode, string> = {
  basic: "Easy project (Basic COCOMO)",
  intermediate: "Intermediate project",
};

export const COCOMO_COST_DRIVERS: { key: CocomoCostDriverKey; label: string; hint: string }[] = [
  { key: "reliability", label: "Required reliability", hint: "How damaging would a failure be?" },
  { key: "database", label: "Database size", hint: "How large is the stored data compared with the code?" },
  { key: "complexity", label: "Product complexity", hint: "How much complex logic, processing or control is needed?" },
  { key: "performance", label: "Performance constraint", hint: "How strict are speed or memory limits?" },
  { key: "analystCapability", label: "Analyst capability", hint: "How experienced are the analysts?" },
  { key: "programmerCapability", label: "Programmer capability", hint: "How experienced are the developers?" },
  { key: "experience", label: "Application experience", hint: "How familiar is the team with this type of system?" },
  { key: "tools", label: "Software tools", hint: "How strong are the tools, automation and environment?" },
];

export const DEFAULT_COST_DRIVERS: Record<CocomoCostDriverKey, number> = {
  reliability: 1,
  database: 1,
  complexity: 1,
  performance: 1,
  analystCapability: 1,
  programmerCapability: 1,
  experience: 1,
  tools: 1,
};

// Metadata for the estimation routes.
export const TECHNIQUE_META: Record<
  Technique,
  { name: string; tagline: string; bestWhen: string; formula: string; outputs: string }
> = {
  fpa: {
    name: "Function Point Analysis",
    tagline: "Size from what the system does",
    bestWhen:
      "Best when you can list the system's features but have not written any code yet. It measures functionality rather than lines of code, so it does not depend on the language.",
    formula: "UFP to VAF to AFP to effort to cost",
    outputs: "Size in function points, effort and cost",
  },
  cocomo: {
    name: "COCOMO",
    tagline: "Effort and time from code size",
    bestWhen:
      "Best when you already have a size in thousands of lines of code (KLOC) and want effort, schedule and cost from a calibrated algorithmic model.",
    formula: "E = a × KLOC^b, then hours, then cost",
    outputs: "Effort, development time, people required and cost",
  },
};

// 12 General System Characteristics, matching the IOT591U module slide.
// (The full IFPUG variant has 14; the two omitted here are "End-user efficiency"
// and "Online update".) Each rated 0..5 -> TDI in [0, 60] -> VAF in [0.65, 1.25].
export const GSC_LABELS = [
  "Data communication",
  "Distributed data processing",
  "Performance",
  "Heavily used configuration",
  "Transaction rate",
  "On-line data entry",
  "Complex processing",
  "Reusability",
  "Installation ease",
  "Operational ease",
  "Facilitate change",
  "Multiple sites",
] as const;

export const GSC_COUNT = GSC_LABELS.length;

export const GSC_DESCRIPTIONS: Record<(typeof GSC_LABELS)[number], string> = {
  "Data communication": "How much of the system relies on data being moved between components or sites?",
  "Distributed data processing": "Is processing spread across multiple servers, services or sites?",
  "Performance": "Are there strict response-time or throughput requirements?",
  "Heavily used configuration": "Will the system run on hardware that is already under pressure?",
  "Transaction rate": "How high is the expected volume of transactions per second/day?",
  "On-line data entry": "How much data is entered live by users vs imported in batches?",
  "Complex processing": "How much specialised logic (rules, maths, security, audit) does the system need?",
  "Reusability": "Is the code expected to be reused across other systems?",
  "Installation ease": "How smooth must installation and conversion be?",
  "Operational ease": "How automated do start-up, back-up and recovery need to be?",
  "Facilitate change": "How easy must it be for users to change rules, queries, reports?",
  "Multiple sites": "Will it be installed at many sites with varying environments?",
};

export const DEFAULT_HOURS_PER_PM = 152;
