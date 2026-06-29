"use client";

import type { Dispatch } from "react";
import type { Scenario } from "@/lib/engine/types";
import type { Action } from "@/lib/state/scenarioReducer";
import { TechniqueHeader } from "./TechniqueHeader";

interface Props {
  scenario: Scenario;
  dispatch: Dispatch<Action>;
}

export function ScopeStep({ scenario, dispatch }: Props) {
  return (
    <div>
      <TechniqueHeader
        step={1}
        title="Describe the project"
        blurb="Set the scope in plain language. This isn't part of the calculation; it's the context that justifies every choice you'll make in the next steps and that the panel will read on the summary page."
      />

      <div className="card p-6 space-y-5">
        <div>
          <label htmlFor="name" className="label">
            Project name
          </label>
          <input
            id="name"
            type="text"
            className="field"
            value={scenario.name}
            placeholder="e.g. Mobile food-ordering app"
            onChange={(e) => dispatch({ type: "SET_NAME", value: e.target.value })}
          />
        </div>

        <div>
          <label htmlFor="description" className="label">
            What does the system do?
          </label>
          <textarea
            id="description"
            className="field min-h-[140px]"
            value={scenario.description}
            placeholder="Describe the users, the main features, the data the system stores, and anything it integrates with. The more concrete this is, the easier the next step will be."
            onChange={(e) => dispatch({ type: "SET_DESCRIPTION", value: e.target.value })}
          />
          <p className="mt-1 text-xs text-slate-500">
            {scenario.description.trim().length} characters · at least 20 needed before the summary will be valid.
          </p>
        </div>
      </div>
    </div>
  );
}
