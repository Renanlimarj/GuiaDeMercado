import { describe, expect, it } from "vitest";
import {
  applyCarryForwardImputation,
  chainMonthlyRates,
  computeJevonsMonthlyPrice,
  computeModifiedLaspeyresIndex,
  evaluateSampleSufficiency,
  filterGeneralOutliers,
} from "../src/index";

describe("@guiadesupermercados/inflation-engine (IBGE)", () => {
  it("computes Jevons geometric mean and filters general outliers outside [1/3, 3x] median", () => {
    expect(computeJevonsMonthlyPrice([1000, 4000])).toBeCloseTo(2000, 4);
    expect(filterGeneralOutliers([1000, 1100, 1050, 9900])).toEqual([1000, 1100, 1050]);
  });

  it("carries forward missing months up to 3 months and drops after 4th missing month", () => {
    const imputed = applyCarryForwardImputation([
      { month: "2026-01", geometricPrice: 1000 },
      { month: "2026-02", geometricPrice: null },
      { month: "2026-03", geometricPrice: null },
      { month: "2026-04", geometricPrice: null },
      { month: "2026-05", geometricPrice: null },
    ]);

    expect(imputed.map((m) => m.effectivePrice)).toEqual([1000, 1000, 1000, 1000, null]);
  });

  it("computes Modified Laspeyres monthly rate and multiplicative chaining", () => {
    const monthly = computeModifiedLaspeyresIndex([
      { weight: 0.6, relative: 1.1 },
      { weight: 0.4, relative: 1.0 },
    ]);
    expect(monthly.monthlyRatePercent).toBeCloseTo(6.0, 2);

    const chained = chainMonthlyRates([2.0, 3.0]);
    expect(chained).toBeCloseTo(5.06, 2);
  });

  it("flags reduced sample when < 5 products or < 3 contributors", () => {
    expect(evaluateSampleSufficiency(4, 5)).toEqual({
      sufficient: false,
      warning: "Amostra reduzida",
    });
    expect(evaluateSampleSufficiency(5, 2)).toEqual({
      sufficient: false,
      warning: "Amostra reduzida",
    });
    expect(evaluateSampleSufficiency(5, 3)).toEqual({ sufficient: true, warning: null });
  });
});
