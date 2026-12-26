import { describe, expect, it } from "vitest";
import {
  applyOfflineMutation,
  computeListTotals,
  groupItemsByCategory,
  resolvePricePromptState,
} from "../src/index";

describe("@guiadesupermercados/shopping-list", () => {
  it("groups items by category and computes estimated vs completed totals", () => {
    const items = [
      {
        id: "i1",
        itemType: "catalog" as const,
        name: "Arroz 5kg",
        category: "Mercearia",
        status: "pending" as const,
        estimatedPriceCents: 2890,
        recordedPriceCents: null,
        priceBasis: "per_item" as const,
      },
      {
        id: "i2",
        itemType: "catalog" as const,
        name: "Banana (kg)",
        category: "Hortifrúti",
        status: "completed" as const,
        estimatedPriceCents: 850,
        recordedPriceCents: 790,
        priceBasis: "per_kg" as const,
      },
    ];

    expect(Object.keys(groupItemsByCategory(items))).toEqual(["Mercearia", "Hortifrúti"]);
    expect(computeListTotals(items)).toEqual({
      pendingCount: 1,
      completedCount: 1,
      estimatedTotalCents: 3680,
      recordedTotalCents: 790,
    });
  });

  it("resolves price prompt showing community and user last prices", () => {
    expect(
      resolvePricePromptState(
        { priceCents: 2890, priceBasis: "per_item", observedAt: "2026-12-25" },
        { priceCents: 2650, priceBasis: "per_item", observedAt: "2026-12-10" },
      ),
    ).toMatchObject({
      suggestedPriceCents: 2890,
      showUserLastPrice: true,
    });
  });

  it("applies offline complete and undo mutations deterministically", () => {
    const list = {
      listId: "l1",
      items: [
        {
          id: "i1",
          itemType: "catalog" as const,
          name: "Café 500g",
          category: "Mercearia",
          status: "pending" as const,
          estimatedPriceCents: 2490,
          recordedPriceCents: null,
          priceBasis: "per_item" as const,
        },
      ],
    };

    const completed = applyOfflineMutation(list, {
      clientMutationId: "m1",
      type: "complete_item",
      itemId: "i1",
      recordedPriceCents: 2390,
      occurredAt: "2026-12-26T12:00:00Z",
    });
    expect(completed.items[0]?.status).toBe("completed");
    expect(completed.items[0]?.recordedPriceCents).toBe(2390);

    const undone = applyOfflineMutation(completed, {
      clientMutationId: "m2",
      type: "undo_item",
      itemId: "i1",
      occurredAt: "2026-12-26T12:01:00Z",
    });
    expect(undone.items[0]?.status).toBe("pending");
    expect(undone.items[0]?.recordedPriceCents).toBeNull();
  });
});
