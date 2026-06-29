import { GSC_COUNT } from "./constants";
import type { Scenario } from "./types";

export interface ValidationError {
  field: string;
  message: string;
}

export function validateScenario(scenario: Scenario): ValidationError[] {
  const errors: ValidationError[] = [];
  if (!scenario.description || scenario.description.trim().length < 20) {
    errors.push({ field: "description", message: "Project description must be at least one clear sentence." });
  }
  if (!Array.isArray(scenario.components)) {
    errors.push({ field: "components", message: "Components must be an array." });
    return errors;
  }
  if (scenario.components.length === 0 || !scenario.components.some((component) => component.count > 0)) {
    errors.push({ field: "components", message: "At least one component with a count above 0 is required." });
  }
  for (const c of scenario.components) {
    if (!c.label || c.label.trim().length === 0) {
      errors.push({ field: `component:${c.id}:label`, message: "Each component needs a label." });
    }
    if (!Number.isInteger(c.count) || c.count < 0) {
      errors.push({ field: `component:${c.id}`, message: "Count must be a non-negative integer." });
    }
  }
  if (scenario.locPerFp <= 0) errors.push({ field: "locPerFp", message: "LOC per FP must be > 0." });
  if (scenario.hoursPerPM <= 0) errors.push({ field: "hoursPerPM", message: "Hours per person-month must be > 0." });
  if (scenario.hoursPerFp <= 0) errors.push({ field: "hoursPerFp", message: "Hours per FP must be > 0." });
  if (scenario.hourlyRate < 0) errors.push({ field: "hourlyRate", message: "Hourly rate must be >= 0." });
  if (scenario.contingencyPct < 0 || scenario.contingencyPct > 100) {
    errors.push({ field: "contingencyPct", message: "Contingency % must be between 0 and 100." });
  }
  if (scenario.optimisticPct > 0) {
    errors.push({ field: "optimisticPct", message: "Optimistic % must be <= 0." });
  }
  if (scenario.pessimisticPct < 0) {
    errors.push({ field: "pessimisticPct", message: "Pessimistic % must be >= 0." });
  }
  if (
    scenario.klocOverride !== undefined &&
    (!Number.isFinite(scenario.klocOverride) || scenario.klocOverride < 0)
  ) {
    errors.push({ field: "klocOverride", message: "KLOC override must be a non-negative number." });
  }
  if (scenario.useGsc) {
    if (!Array.isArray(scenario.gsc) || scenario.gsc.length !== GSC_COUNT) {
      errors.push({ field: "gsc", message: `GSC ratings must include all ${GSC_COUNT} factors.` });
    } else {
      scenario.gsc.forEach((rating, index) => {
        if (!Number.isInteger(rating) || rating < 0 || rating > 5) {
          errors.push({ field: `gsc:${index}`, message: "Each GSC rating must be an integer from 0 to 5." });
        }
      });
    }
  }
  return errors;
}
