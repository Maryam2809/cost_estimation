import { GSC_COUNT } from "@/lib/engine/constants";
import { emptyScenario } from "@/lib/engine/scenarios";
import type { CocomoCostDriverKey, CocomoMode, FpaComponent, Scenario, Technique } from "@/lib/engine/types";

export type Action =
  | { type: "SET_NAME"; value: string }
  | { type: "SET_DESCRIPTION"; value: string }
  | { type: "SET_TECHNIQUE"; value: Technique }
  // FPA
  | { type: "ADD_COMPONENT"; component: FpaComponent }
  | { type: "UPDATE_COMPONENT"; id: string; patch: Partial<FpaComponent> }
  | { type: "REMOVE_COMPONENT"; id: string }
  | { type: "TOGGLE_GSC"; value: boolean }
  | { type: "SET_GSC"; index: number; value: number }
  | { type: "SET_HOURS_PER_FP"; value: number }
  // COCOMO
  | { type: "SET_KLOC"; value: number }
  | { type: "SET_COCOMO_MODE"; mode: CocomoMode }
  | { type: "SET_COST_DRIVER"; key: CocomoCostDriverKey; value: number }
  // shared cost
  | { type: "SET_AVERAGE_SALARY"; value: number }
  | { type: "SET_CONTINGENCY_PCT"; value: number }
  | { type: "RESET" }
  | { type: "REPLACE"; scenario: Scenario };

export function scenarioReducer(state: Scenario, action: Action): Scenario {
  switch (action.type) {
    case "SET_NAME":
      return { ...state, name: action.value };
    case "SET_DESCRIPTION":
      return { ...state, description: action.value };
    case "SET_TECHNIQUE":
      return { ...state, technique: action.value };

    case "ADD_COMPONENT":
      return { ...state, components: [...state.components, action.component] };
    case "UPDATE_COMPONENT":
      return {
        ...state,
        components: state.components.map((c) => (c.id === action.id ? { ...c, ...action.patch } : c)),
      };
    case "REMOVE_COMPONENT":
      return { ...state, components: state.components.filter((c) => c.id !== action.id) };
    case "TOGGLE_GSC":
      return { ...state, useGsc: action.value };
    case "SET_GSC": {
      const next = [...state.gsc];
      while (next.length < GSC_COUNT) next.push(0);
      next[action.index] = Math.max(0, Math.min(5, Math.round(action.value)));
      return { ...state, gsc: next };
    }
    case "SET_HOURS_PER_FP":
      return { ...state, hoursPerFp: action.value };

    case "SET_KLOC":
      return { ...state, kloc: action.value };
    case "SET_COCOMO_MODE":
      return { ...state, cocomoMode: action.mode };
    case "SET_COST_DRIVER":
      return {
        ...state,
        costDrivers: {
          ...state.costDrivers,
          [action.key]: action.value,
        },
      };

    case "SET_AVERAGE_SALARY":
      return { ...state, averageSalary: action.value };
    case "SET_CONTINGENCY_PCT":
      return { ...state, contingencyPct: action.value };

    case "REPLACE":
      return action.scenario;
    case "RESET":
      return emptyScenario();
    default:
      return state;
  }
}
