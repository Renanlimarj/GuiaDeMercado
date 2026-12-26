import { describe, expect, it } from "vitest";
import { aggregateRatings, canUserRateSupermarket, validateRatingInput } from "../src/index";

describe("@guiadesupermercados/ratings", () => {
  it("accepts only integer ratings from 1 to 5 and requires check-in", () => {
    expect(validateRatingInput(5)).toEqual({ ok: true, rating: 5 });
    expect(validateRatingInput(0).ok).toBe(false);
    expect(validateRatingInput(4.5).ok).toBe(false);
    expect(canUserRateSupermarket([])).toBe(false);
    expect(canUserRateSupermarket([{ supermarketId: "s1", status: "completed" }], "s1")).toBe(true);
  });

  it("computes 1-decimal average only when total > 0", () => {
    expect(aggregateRatings([])).toEqual({ totalCount: 0, averageRating: null });
    expect(aggregateRatings([5, 4, 4])).toEqual({ totalCount: 3, averageRating: 4.3 });
  });
});
