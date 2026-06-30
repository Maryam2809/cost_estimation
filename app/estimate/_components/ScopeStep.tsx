"use client";

import type { Dispatch } from "react";
import type { Scenario } from "@/lib/engine/types";
import { hasError, scopeErrors } from "@/lib/engine/validate";
import type { Action } from "@/lib/state/scenarioReducer";
import { TechniqueHeader } from "./TechniqueHeader";

interface Props {
  scenario: Scenario;
  dispatch: Dispatch<Action>;
}

export function ScopeStep({ scenario, dispatch }: Props) {
  const errors = scopeErrors(scenario);
  const nameInvalid = scenario.name.length > 0 ? false : hasError(errors, "name");

  return (
    <div>
      <TechniqueHeader
        step={1}
        title="Describe the project"
        blurb="Give the estimate a project name. The system description is optional context for the report and is not part of the COCOMO calculation."
      />

      <div className="card space-y-5 p-6">
        <div>
          <label htmlFor="name" className="label">
            Project name
          </label>
          <input
            id="name"
            type="text"
            className={`field ${nameInvalid ? "border-rose-400" : ""}`}
            value={scenario.name}
            placeholder="e.g. Mobile food-ordering app"
            aria-invalid={nameInvalid || undefined}
            onChange={(event) => dispatch({ type: "SET_NAME", value: event.target.value })}
          />
        </div>

        <div>
          <label htmlFor="description" className="label">
            What does the system do? <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id="description"
            className="field min-h-[140px]"
            value={scenario.description}
            placeholder="Optional: describe the users, main features, data stored, and integrations."
            onChange={(event) => dispatch({ type: "SET_DESCRIPTION", value: event.target.value })}
          />
          <p className="mt-1 text-xs text-slate-500">This helps explain the estimate but is not required.</p>
        </div>
      </div>
    </div>
  );
}
