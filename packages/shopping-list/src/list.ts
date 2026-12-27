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

export interface NewListItemInput {
  readonly name: string;
  readonly category: string;
  readonly priceBasis?: "per_item" | "per_kg";
  readonly estimatedPriceCents?: number | null;
  readonly itemType?: "catalog" | "adhoc";
  readonly id?: string;
}

export function validateNewListItem(
  input: NewListItemInput,
): { readonly ok: true; readonly item: ShoppingListItemView } | { readonly ok: false; readonly error: string } {
  const trimmedName = input.name.trim();
  if (trimmedName.length < 2 || trimmedName.length > 100) {
    return { ok: false, error: "O nome do item deve ter entre 2 e 100 caracteres." };
  }

  const trimmedCategory = input.category.trim();
  if (!trimmedCategory) {
    return { ok: false, error: "Selecione uma categoria para o item." };
  }

  return {
    ok: true,
    item: {
      id: input.id ?? `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      itemType: input.itemType ?? "adhoc",
      name: trimmedName,
      category: trimmedCategory,
      status: "pending",
      estimatedPriceCents:
        input.estimatedPriceCents && input.estimatedPriceCents > 0
          ? input.estimatedPriceCents
          : null,
      recordedPriceCents: null,
      priceBasis: input.priceBasis ?? "per_item",
    },
  };
}
