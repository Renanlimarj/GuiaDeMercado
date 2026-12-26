export interface ShoppingListItemView {
  readonly id: string;
  readonly itemType: "catalog" | "adhoc";
  readonly name: string;
  readonly category: string;
  readonly status: "pending" | "completed";
  readonly estimatedPriceCents: number | null;
  readonly recordedPriceCents: number | null;
  readonly priceBasis: "per_item" | "per_kg";
}

export interface ListTotals {
  readonly pendingCount: number;
  readonly completedCount: number;
  readonly estimatedTotalCents: number;
  readonly recordedTotalCents: number;
}

export function groupItemsByCategory(
  items: readonly ShoppingListItemView[],
): Readonly<Record<string, readonly ShoppingListItemView[]>> {
  const grouped: Record<string, ShoppingListItemView[]> = {};
  for (const item of items) {
    const bucket = grouped[item.category] ?? [];
    bucket.push(item);
    grouped[item.category] = bucket;
  }
  return grouped;
}

export function computeListTotals(items: readonly ShoppingListItemView[]): ListTotals {
  let pendingCount = 0;
  let completedCount = 0;
  let estimatedTotalCents = 0;
  let recordedTotalCents = 0;

  for (const item of items) {
    if (item.status === "pending") {
      pendingCount++;
      estimatedTotalCents += item.estimatedPriceCents ?? 0;
    } else {
      completedCount++;
      const effective = item.recordedPriceCents ?? item.estimatedPriceCents ?? 0;
      estimatedTotalCents += effective;
      recordedTotalCents += item.recordedPriceCents ?? 0;
    }
  }

  return { pendingCount, completedCount, estimatedTotalCents, recordedTotalCents };
}

export interface ReferencePrice {
  readonly priceCents: number;
  readonly priceBasis: "per_item" | "per_kg";
  readonly observedAt: string;
}

export function resolvePricePromptState(
  latestCommunityPrice: ReferencePrice | null,
  lastUserPrice: ReferencePrice | null,
) {
  const suggestedPriceCents = latestCommunityPrice?.priceCents ?? lastUserPrice?.priceCents ?? null;
  const showUserLastPrice =
    Boolean(lastUserPrice) && lastUserPrice?.priceCents !== latestCommunityPrice?.priceCents;

  return {
    suggestedPriceCents,
    latestCommunityPrice,
    lastUserPrice,
    showUserLastPrice,
  };
}
