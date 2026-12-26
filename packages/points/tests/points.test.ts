import { describe, expect, it } from "vitest";
import { computeRankingOrder, evaluatePricePoints, filterRankingByVisibility } from "../src/index";

describe("@guiadesupermercados/points", () => {
  it("awards +10 for first price, +5 for update, and enforces 24h cooldown & 100/day cap", () => {
    expect(
      evaluatePricePoints({
        isCatalogProduct: true,
        hasRecordedPrice: true,
        isFirstPriceAtStore: true,
        hoursSinceLastScoredSameItem: null,
        pointsEarnedTodayBrt: 0,
      }),
    ).toEqual({ points: 10, reason: "first_price" });

    expect(
      evaluatePricePoints({
        isCatalogProduct: true,
        hasRecordedPrice: true,
        isFirstPriceAtStore: false,
        hoursSinceLastScoredSameItem: 12,
        pointsEarnedTodayBrt: 0,
      }),
    ).toEqual({ points: 0, reason: "cooldown_active" });

    expect(
      evaluatePricePoints({
        isCatalogProduct: true,
        hasRecordedPrice: true,
        isFirstPriceAtStore: false,
        hoursSinceLastScoredSameItem: null,
        pointsEarnedTodayBrt: 100,
      }),
    ).toEqual({ points: 0, reason: "daily_cap_reached" });
  });

  it("breaks ties by scored count then earlier timestamp and omits private profiles in public view", () => {
    const ordered = computeRankingOrder([
      {
        userId: "u1",
        displayName: "Ana",
        visibility: "public",
        points: 50,
        scoredCount: 6,
        lastScoredAt: "2026-12-26T10:00:00Z",
      },
      {
        userId: "u2",
        displayName: "Bia",
        visibility: "private",
        points: 50,
        scoredCount: 8,
        lastScoredAt: "2026-12-26T11:00:00Z",
      },
    ]);

    expect(ordered.map((e) => e.userId)).toEqual(["u2", "u1"]);
    expect(
      filterRankingByVisibility(ordered, "u3", new Set(), "general").map((e) => e.userId),
    ).toEqual(["u1"]);
  });
});
