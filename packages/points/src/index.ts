export interface PricePointsInput {
  readonly isCatalogProduct: boolean;
  readonly hasRecordedPrice: boolean;
  readonly isFirstPriceAtStore: boolean;
  readonly hoursSinceLastScoredSameItem: number | null;
  readonly pointsEarnedTodayBrt: number;
}

export type PricePointsEvaluation =
  | { readonly points: 10; readonly reason: "first_price" }
  | { readonly points: 5; readonly reason: "update_or_confirm" }
  | {
      readonly points: 0;
      readonly reason: "not_eligible" | "cooldown_active" | "daily_cap_reached";
    };

export function evaluatePricePoints(input: PricePointsInput): PricePointsEvaluation {
  if (!input.isCatalogProduct || !input.hasRecordedPrice) {
    return { points: 0, reason: "not_eligible" };
  }
  if (input.hoursSinceLastScoredSameItem !== null && input.hoursSinceLastScoredSameItem < 24) {
    return { points: 0, reason: "cooldown_active" };
  }
  if (input.pointsEarnedTodayBrt >= 100) {
    return { points: 0, reason: "daily_cap_reached" };
  }
  if (input.isFirstPriceAtStore) {
    return { points: 10, reason: "first_price" };
  }
  return { points: 5, reason: "update_or_confirm" };
}

export interface RankingEntry {
  readonly userId: string;
  readonly displayName: string;
  readonly visibility: "public" | "private";
  readonly points: number;
  readonly scoredCount: number;
  readonly lastScoredAt: string;
}

export function computeRankingOrder(entries: readonly RankingEntry[]): readonly RankingEntry[] {
  return [...entries].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.scoredCount !== a.scoredCount) return b.scoredCount - a.scoredCount;
    return a.lastScoredAt.localeCompare(b.lastScoredAt);
  });
}

export function filterRankingByVisibility(
  entries: readonly RankingEntry[],
  viewerId: string | null,
  approvedFollowingIds: ReadonlySet<string>,
  scope: "general" | "following",
): readonly RankingEntry[] {
  return entries.filter((entry) => {
    if (scope === "following") {
      return entry.userId === viewerId || approvedFollowingIds.has(entry.userId);
    }
    return entry.visibility === "public";
  });
}
