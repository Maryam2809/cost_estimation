import { describe, expect, it } from "vitest";
import { applyCost } from "../cost";
import { afpToKloc } from "../convert";
import { cocomoBasic } from "../cocomo";
import { computeAFP, computeTdi, computeUFP, computeVafFromGsc } from "../fpa";
import { pertRange } from "../pert";
import { simpleEffort } from "../simple";
import { estimate } from "../estimate";
import { exampleScenario } from "../scenarios";
import { GSC_COUNT } from "../constants";

const close = (a: number, b: number, tol = 1) => Math.abs(a - b) <= tol;

describe("FPA component weights", () => {
  it("sums the example scenario to 73 UFP", () => {
    const ufp = computeUFP(exampleScenario().components);
    expect(ufp).toBe(73);
  });
});

describe("GSC -> TDI -> VAF", () => {
  it("uses 12 factors from the IOT591U slide variant", () => {
    expect(GSC_COUNT).toBe(12);
  });
  it("computes the slide's worked example: TDI=32 -> VAF=0.97", () => {
    const gsc = [1, 0, 2, 1, 4, 4, 2, 4, 5, 5, 4, 0];
    expect(computeTdi(gsc)).toBe(32);
    expect(computeVafFromGsc(gsc)).toBeCloseTo(0.97, 4);
  });
  it("AFP = UFP when GSC off, AFP = UFP * VAF when on", () => {
    expect(computeAFP(73, false, 1.5)).toBe(73);
    expect(computeAFP(73, true, 0.97)).toBeCloseTo(73 * 0.97, 5);
  });
  it("clamps VAF to [0.65, 1.35]", () => {
    expect(computeAFP(100, true, 2.0)).toBeCloseTo(135, 5);
    expect(computeAFP(100, true, 0.1)).toBeCloseTo(65, 5);
  });
});

describe("FP -> KLOC", () => {
  it("converts 73 AFP at 53 LOC/FP (Java) to 3.869 KLOC", () => {
    expect(afpToKloc(73, 53)).toBeCloseTo(3.869, 3);
  });
});

describe("COCOMO Basic", () => {
  it("organic at 3.869 KLOC yields ~9.93 person-months", () => {
    const out = cocomoBasic(3.869, "organic");
    expect(close(out.effortPersonMonths, 9.93, 0.1)).toBe(true);
  });
  it("embedded grows effort faster than organic for the same size", () => {
    const o = cocomoBasic(10, "organic").effortPersonMonths;
    const e = cocomoBasic(10, "embedded").effortPersonMonths;
    expect(e).toBeGreaterThan(o);
  });
});

describe("Simple effort", () => {
  it("multiplies AFP by hours-per-FP", () => {
    const out = simpleEffort(73, 12, 152);
    expect(out.effortHours).toBe(876);
    expect(out.effortPersonMonths).toBeCloseTo(876 / 152, 5);
  });
});

describe("Cost", () => {
  it("applies contingency multiplicatively", () => {
    const out = applyCost(1511, 60, 20);
    expect(close(out.baseCost, 90660, 1)).toBe(true);
    expect(close(out.finalCost, 108792, 1)).toBe(true);
  });
});

describe("PERT three-point range", () => {
  it("low/high follow optimistic/pessimistic percentages", () => {
    const r = pertRange(100000, -15, 40);
    expect(r.low).toBeCloseTo(85000, 4);
    expect(r.high).toBeCloseTo(140000, 4);
  });
  it("expected = (O + 4M + P) / 6 and sd = (P - O) / 6", () => {
    const M = 100000;
    const r = pertRange(M, -15, 40);
    expect(r.expected).toBeCloseTo((r.low + 4 * M + r.high) / 6, 4);
    expect(r.sd).toBeCloseTo((r.high - r.low) / 6, 4);
  });
});

describe("End-to-end example scenario (COCOMO Organic, no GSC)", () => {
  const result = estimate(exampleScenario());
  const c = result.cocomo;
  it("size = 73 UFP, AFP = 73 (no GSC)", () => {
    expect(c.sizeUFP).toBe(73);
    expect(c.sizeAFP).toBe(73);
    expect(c.tdi).toBe(0);
    expect(c.vaf).toBe(1);
  });
  it("computed KLOC ~ 3.869 and used KLOC matches", () => {
    expect(c.klocComputed).toBeCloseTo(3.869, 3);
    expect(c.klocUsed).toBeCloseTo(3.869, 3);
    expect(c.klocOverridden).toBe(false);
  });
  it("effort hours in the 1505-1515 band (Boehm 1981 organic)", () => {
    expect(c.effortHours).toBeGreaterThan(1505);
    expect(c.effortHours).toBeLessThan(1515);
  });
  it("final cost in £108,500 - £109,000 band", () => {
    expect(c.finalCost).toBeGreaterThan(108500);
    expect(c.finalCost).toBeLessThan(109000);
  });
  it("PERT expected follows the formula on the computed final cost", () => {
    expect(c.range.expected).toBeCloseTo(((0.85 + 4 + 1.40) / 6) * c.finalCost, 2);
  });
});

describe("KLOC override", () => {
  it("uses the override at the COCOMO step when supplied", () => {
    const scenario = { ...exampleScenario(), klocOverride: 8 };
    const result = estimate(scenario);
    const c = result.cocomo;
    expect(c.klocOverridden).toBe(true);
    expect(c.klocUsed).toBe(8);
    expect(c.klocComputed).toBeCloseTo(3.869, 3);
    // effort should reflect KLOC=8, not the computed 3.869
    const expectedEffortPM = 2.4 * Math.pow(8, 1.05);
    expect(c.effortPersonMonths).toBeCloseTo(expectedEffortPM, 4);
  });
});

describe("End-to-end example with all 12 GSC ratings set to slide example", () => {
  const scenario = {
    ...exampleScenario(),
    useGsc: true,
    gsc: [1, 0, 2, 1, 4, 4, 2, 4, 5, 5, 4, 0],
  };
  const c = estimate(scenario).cocomo;
  it("TDI=32 and VAF=0.97", () => {
    expect(c.tdi).toBe(32);
    expect(c.vaf).toBeCloseTo(0.97, 4);
  });
  it("AFP = 73 * 0.97 ~ 70.81", () => {
    expect(c.sizeAFP).toBeCloseTo(73 * 0.97, 4);
  });
});

describe("Simple vs COCOMO divergence", () => {
  it("simple is linear in size; COCOMO grows faster", () => {
    const small = estimate(exampleScenario());
    const big = estimate({
      ...exampleScenario(),
      components: exampleScenario().components.map((c) => ({ ...c, count: c.count * 10 })),
    });
    const simpleRatio = big.simple.finalCost / small.simple.finalCost;
    const cocomoRatio = big.cocomo.finalCost / small.cocomo.finalCost;
    expect(simpleRatio).toBeCloseTo(10, 5);
    expect(cocomoRatio).toBeGreaterThan(simpleRatio);
  });
});
