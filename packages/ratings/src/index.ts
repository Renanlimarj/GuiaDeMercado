export function validateRatingInput(
  rating: number,
):
  | { readonly ok: true; readonly rating: 1 | 2 | 3 | 4 | 5 }
  | { readonly ok: false; readonly error: string } {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: "A nota deve ser um número inteiro entre 1 e 5 estrelas." };
  }
  return { ok: true, rating: rating as 1 | 2 | 3 | 4 | 5 };
}

export interface CheckinEligibilityRecord {
  readonly supermarketId: string;
  readonly status: "active" | "completed" | "cancelled";
}

export function canUserRateSupermarket(
  checkins: readonly CheckinEligibilityRecord[],
  supermarketId?: string,
): boolean {
  if (!supermarketId) return false;
  return checkins.some(
    (c) => c.supermarketId === supermarketId && (c.status === "active" || c.status === "completed"),
  );
}

export function aggregateRatings(ratings: readonly number[]): {
  readonly totalCount: number;
  readonly averageRating: number | null;
} {
  if (ratings.length === 0) {
    return { totalCount: 0, averageRating: null };
  }
  const sum = ratings.reduce((acc, val) => acc + val, 0);
  return {
    totalCount: ratings.length,
    averageRating: Math.round((sum / ratings.length) * 10) / 10,
  };
}
