import type { ShoppingListItemView } from "./list";

export interface OfflineShoppingListState {
  readonly listId: string;
  readonly items: readonly ShoppingListItemView[];
}

export type OfflineMutation =
  | {
      readonly clientMutationId: string;
      readonly type: "complete_item";
      readonly itemId: string;
      readonly recordedPriceCents: number | null;
      readonly occurredAt: string;
    }
  | {
      readonly clientMutationId: string;
      readonly type: "undo_item";
      readonly itemId: string;
      readonly occurredAt: string;
    };

export function applyOfflineMutation(
  state: OfflineShoppingListState,
  mutation: OfflineMutation,
): OfflineShoppingListState {
  return {
    ...state,
    items: state.items.map((item) => {
      if (item.id !== mutation.itemId) return item;
      if (mutation.type === "complete_item") {
        return {
          ...item,
          status: "completed",
          recordedPriceCents: mutation.recordedPriceCents,
        };
      }
      return {
        ...item,
        status: "pending",
        recordedPriceCents: null,
      };
    }),
  };
}
