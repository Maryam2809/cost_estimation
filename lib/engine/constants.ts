import type { Complexity, CocomoMode, FpType } from "./types";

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
  EI: "An action that enters or changes data (e.g. place order, create account).",
  EO: "Processed or derived data sent out (e.g. sales report, computed summary).",
  EQ: "A retrieve-and-display with no real processing (e.g. search, status lookup).",
  ILF: "Data the system stores and maintains itself (e.g. product catalogue).",
  EIF: "Data owned by another system that this one only references (e.g. inventory feed).",
};

export const COCOMO_COEFFICIENTS: Record<CocomoMode, { a: number; b: number; c: number }> = {
  organic: { a: 2.4, b: 1.05, c: 0.38 },
  semi: { a: 3.0, b: 1.12, c: 0.35 },
  embedded: { a: 3.6, b: 1.20, c: 0.32 },
};

export const COCOMO_MODE_LABELS: Record<CocomoMode, string> = {
  organic: "Organic (small, familiar team)",
  semi: "Semi-detached (mixed experience, moderate complexity)",
  embedded: "Embedded (tight constraints, integration heavy)",
};

export const LANGUAGE_LOC_PER_FP: { language: string; locPerFp: number }[] = [
  { language: "Java", locPerFp: 53 },
  { language: "JavaScript / TypeScript", locPerFp: 47 },
  { language: "Python", locPerFp: 42 },
  { language: "C#", locPerFp: 54 },
  { language: "C++", locPerFp: 55 },
  { language: "C", locPerFp: 128 },
  { language: "SQL", locPerFp: 13 },
];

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
