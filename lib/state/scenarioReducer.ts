import { GSC_COUNT } from "@/lib/engine/constants";
import { emptyScenario } from "@/lib/engine/scenarios";
import type { CocomoMode, FpaComponent, Scenario } from "@/lib/engine/types";

export type Action =
  | { type: "SET_NAME"; value: string }
  | { type: "SET_DESCRIPTION"; value: string }
  | { type: "ADD_COMPONENT"; component: FpaComponent }
  | { type: "UPDATE_COMPONENT"; id: string; patch: Partial<FpaComponent> }
  | { type: "REMOVE_COMPONENT"; id: string }
  | { type: "TOGGLE_GSC"; value: boolean }
  | { type: "SET_GSC"; index: number; value: number }
  | { type: "SET_LANGUAGE"; language: string; locPerFp: number }
  | { type: "SET_COCOMO_MODE"; mode: CocomoMode }
  | { type: "SET_KLOC_OVERRIDE"; value: number | undefined }
  | { type: "SET_HOURS_PER_PM"; value: number }
  | { type: "SET_HOURLY_RATE"; value: number }
  | { type: "SET_CONTINGENCY_PCT"; value: number }
  | { type: "SET_OPTIMISTIC_PCT"; value: number }
  | { type: "SET_PESSIMISTIC_PCT"; value: number }
  | { type: "ADD_ASSUMPTION"; value: string }
  | { type: "UPDATE_ASSUMPTION"; index: number; value: string }
  | { type: "REMOVE_ASSUMPTION"; index: number }
  | { type: "RESET" }
  | { type: "REPLACE"; scenario: Scenario };

export function scenarioReducer(state: Scenario, action: Action): Scenario {
  switch (action.type) {
    case "SET_NAME":
      return { ...state, name: action.value };
    case "SET_DESCRIPTION":
      return { ...state, description: action.value };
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
    case "SET_LANGUAGE":
      return { ...state, language: action.language, locPerFp: action.locPerFp };
    case "SET_COCOMO_MODE":
      return { ...state, effortMethod: action.mode };
    case "SET_KLOC_OVERRIDE":
      return { ...state, klocOverride: action.value };
    case "SET_HOURS_PER_PM":
      return { ...state, hoursPerPM: action.value };
    case "SET_HOURLY_RATE":
      return { ...state, hourlyRate: action.value };
    case "SET_CONTINGENCY_PCT":
      return { ...state, contingencyPct: action.value };
    case "SET_OPTIMISTIC_PCT":
      return { ...state, optimisticPct: action.value };
    case "SET_PESSIMISTIC_PCT":
      return { ...state, pessimisticPct: action.value };
    case "ADD_ASSUMPTION":
      return { ...state, assumptions: [...state.assumptions, action.value] };
    case "UPDATE_ASSUMPTION":
      return {
        ...state,
        assumptions: state.assumptions.map((a, i) => (i === action.index ? action.value : a)),
      };
    case "REMOVE_ASSUMPTION":
      return { ...state, assumptions: state.assumptions.filter((_, i) => i !== action.index) };
    case "REPLACE":
      return action.scenario;
    case "RESET":
      return emptyScenario();
    default:
      return state;
  }
}
