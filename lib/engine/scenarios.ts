import { DEFAULT_COST_DRIVERS, GSC_COUNT } from "./constants";
import type { Scenario } from "./types";

export function emptyScenario(): Scenario {
  return {
    id: "new",
    name: "",
    description: "",
    technique: "cocomo",

    // FPA
    components: [],
    useGsc: false,
    gsc: Array(GSC_COUNT).fill(0),
    hoursPerFp: 8,

    // COCOMO
    kloc: 0,
    cocomoMode: "basic",
    costDrivers: { ...DEFAULT_COST_DRIVERS },

    // shared cost
    averageSalary: 3000,
    contingencyPct: 20,
  };
}

// A small worked example used by the engine tests so the maths is pinned to
// known values. Not surfaced in the UI.
export function exampleScenario(): Scenario {
  return {
    ...emptyScenario(),
    id: "example-ecommerce",
    name: "Example E-Commerce Platform",
    description:
      "Online store with a product catalogue, customer accounts, ordering and basic reporting. Used as a fixture for the engine tests.",
    technique: "fpa",
    averageSalary: 60,
    components: [
      { id: "c1", type: "ILF", label: "Product catalogue", complexity: "avg", count: 1 },
      { id: "c2", type: "ILF", label: "Customer accounts", complexity: "avg", count: 1 },
      { id: "c3", type: "ILF", label: "Orders", complexity: "avg", count: 1 },
      { id: "c4", type: "EIF", label: "Inventory feed", complexity: "avg", count: 1 },
      { id: "c5", type: "EI", label: "Place order", complexity: "avg", count: 1 },
      { id: "c6", type: "EI", label: "Create / update account", complexity: "avg", count: 1 },
      { id: "c7", type: "EI", label: "Update product (admin)", complexity: "avg", count: 1 },
      { id: "c8", type: "EI", label: "Checkout / payment", complexity: "high", count: 1 },
      { id: "c9", type: "EO", label: "Sales / reporting", complexity: "avg", count: 1 },
      { id: "c10", type: "EO", label: "Order summary", complexity: "avg", count: 1 },
      { id: "c11", type: "EQ", label: "Catalogue search", complexity: "avg", count: 1 },
      { id: "c12", type: "EQ", label: "Order status", complexity: "avg", count: 1 },
    ],
    hoursPerFp: 12,
  };
}
