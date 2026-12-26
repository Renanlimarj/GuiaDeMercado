export function computeJevonsMonthlyPrice(pricesCents: readonly number[]): number | null {
  const valid = pricesCents.filter((p) => Number.isFinite(p) && p > 0);
  if (valid.length === 0) return null;
  const logSum = valid.reduce((acc, p) => acc + Math.log(p), 0);
  return Math.exp(logSum / valid.length);
}

export function filterGeneralOutliers(pricesCents: readonly number[]): readonly number[] {
  const valid = pricesCents.filter((p) => Number.isFinite(p) && p > 0);
  if (valid.length < 3) return valid;

  const sorted = [...valid].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 1
      ? (sorted[mid] ?? 0)
      : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;

  return valid.filter((p) => p >= median / 3 && p <= median * 3);
}

export interface MonthlyObservation {
  readonly month: string;
  readonly geometricPrice: number | null;
}

export interface ImputedMonthPoint {
  readonly month: string;
  readonly effectivePrice: number | null;
  readonly origin: "collected" | "imputed" | "inactive";
}

export function applyCarryForwardImputation(
  series: readonly MonthlyObservation[],
  maxCarryMonths = 3,
): readonly ImputedMonthPoint[] {
  let lastPrice: number | null = null;
  let missingStreak = 0;

  return series.map((point) => {
    if (point.geometricPrice !== null && point.geometricPrice > 0) {
      lastPrice = point.geometricPrice;
      missingStreak = 0;
      return { month: point.month, effectivePrice: point.geometricPrice, origin: "collected" };
    }

    if (lastPrice !== null && missingStreak < maxCarryMonths) {
      missingStreak++;
      return { month: point.month, effectivePrice: lastPrice, origin: "imputed" };
    }

    missingStreak++;
    lastPrice = null;
    return { month: point.month, effectivePrice: null, origin: "inactive" };
  });
}
