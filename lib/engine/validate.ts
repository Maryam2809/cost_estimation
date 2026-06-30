import { COCOMO_COST_DRIVERS, GSC_COUNT } from "./constants";
import type { Scenario } from "./types";

export interface ValidationError {
  field: string;
  message: string;
}

export function hasError(errors: ValidationError[], field: string): boolean {
  return errors.some((e) => e.field === field);
}

// Step 1 — scope.
export function scopeErrors(scenario: Scenario): ValidationError[] {
  const errors: ValidationError[] = [];
  if (!scenario.name || scenario.name.trim().length === 0) {
    errors.push({ field: "name", message: "Project name is required." });
  }
  return errors;
}

function costErrors(scenario: Scenario): ValidationError[] {
  const errors: ValidationError[] = [];
  if (!Number.isFinite(scenario.averageSalary) || scenario.averageSalary <= 0) {
    errors.push({ field: "averageSalary", message: "Average salary must be greater than 0." });
  }
  if (!Number.isFinite(scenario.contingencyPct) || scenario.contingencyPct < 0 || scenario.contingencyPct > 100) {
    errors.push({ field: "contingencyPct", message: "Contingency % must be between 0 and 100." });
  }
  return errors;
}

// Step 2 — the inputs for whichever technique is selected.
export function techniqueErrors(scenario: Scenario): ValidationError[] {
  const errors: ValidationError[] = [];

  if (scenario.technique === "fpa") {
    if (!Array.isArray(scenario.components) || scenario.components.length === 0) {
      errors.push({ field: "components", message: "Add at least one function component." });
    } else {
      if (!scenario.components.some((c) => Number.isFinite(c.count) && c.count > 0)) {
        errors.push({ field: "components", message: "At least one component must have a count above 0." });
      }
      scenario.components.forEach((c) => {
        if (!c.label || c.label.trim().length === 0) {
          errors.push({ field: `component:${c.id}:label`, message: "Each component needs a label." });
        }
        if (!Number.isInteger(c.count) || c.count < 0) {
          errors.push({ field: `component:${c.id}:count`, message: "Count must be a whole number of 0 or more." });
        }
      });
    }
    if (!Number.isFinite(scenario.hoursPerFp) || scenario.hoursPerFp <= 0) {
      errors.push({ field: "hoursPerFp", message: "Hours per function point must be greater than 0." });
    }
    if (scenario.useGsc) {
      if (!Array.isArray(scenario.gsc) || scenario.gsc.length !== GSC_COUNT) {
        errors.push({ field: "gsc", message: `All ${GSC_COUNT} GSC factors must be rated.` });
      } else {
        scenario.gsc.forEach((r, i) => {
          if (!Number.isInteger(r) || r < 0 || r > 5) {
            errors.push({ field: `gsc:${i}`, message: "Each GSC rating must be a whole number from 0 to 5." });
          }
        });
      }
    }
    errors.push(...costErrors(scenario));
  }

  if (scenario.technique === "cocomo") {
    if (!Number.isFinite(scenario.kloc) || scenario.kloc <= 0) {
      errors.push({ field: "kloc", message: "Enter a KLOC value greater than 0." });
    }
    if (scenario.cocomoMode === "intermediate") {
      COCOMO_COST_DRIVERS.forEach((driver) => {
        const value = scenario.costDrivers?.[driver.key];
        if (!Number.isFinite(value) || value <= 0) {
          errors.push({
            field: `costDriver:${driver.key}`,
            message: "Each intermediate cost-driver multiplier must be greater than 0.",
          });
        }
      });
    }
    errors.push(...costErrors(scenario));
  }

  return errors;
}

// Errors for a given wizard step (1 = scope, 2 = technique inputs).
export function stepErrors(scenario: Scenario, step: number): ValidationError[] {
  if (step === 1) return scopeErrors(scenario);
  if (step === 2) return techniqueErrors(scenario);
  return [];
}

// Whole-scenario validity (used by the API route).
export function validateScenario(scenario: Scenario): ValidationError[] {
  return [...scopeErrors(scenario), ...techniqueErrors(scenario)];
}
