import { createHash } from "node:crypto";

export type PartnerScope =
  | "catalog:read"
  | "catalog:write_ean"
  | "prices:write"
  | "prices:read"
  | "batches:read"
  | "store_summary:read";

export interface PartnerCredentialRecord {
  readonly status: "active" | "rotated" | "revoked";
  readonly scopes: readonly PartnerScope[];
  readonly authorizedStoreIds: readonly string[];
}

export function hashApiKeySha256(plainKey: string): string {
  return createHash("sha256").update(plainKey).digest("hex");
}

export function authorizePartnerScope(
  credential: PartnerCredentialRecord,
  requiredScope: PartnerScope,
  storeId?: string,
): boolean {
  if (credential.status !== "active") return false;
  if (!credential.scopes.includes(requiredScope)) return false;
  if (storeId && !credential.authorizedStoreIds.includes(storeId)) return false;
  return true;
}

export function normalizeBatchIngestion<T>(
  items: readonly T[],
):
  | { readonly ok: true; readonly items: readonly T[] }
  | { readonly ok: false; readonly error: string } {
  if (items.length === 0) {
    return { ok: false, error: "O lote deve conter pelo menos 1 item." };
  }
  if (items.length > 1000) {
    return { ok: false, error: "O lote excede o limite máximo de 1.000 itens." };
  }
  return { ok: true, items };
}

export interface PartnerBatchItemInput {
  readonly storeId: string;
  readonly ean: string;
  readonly priceCents: number;
  readonly promoPriceCents?: number;
  readonly availability: "available" | "unavailable";
}

export function validatePartnerBatchItem(
  item: PartnerBatchItemInput,
  catalogProduct: { readonly id: string; readonly status: "active" | "inactive" } | null,
  medianPriceCents: number | null,
):
  | { readonly ok: true; readonly extremeDeviationWarning: boolean }
  | { readonly ok: false; readonly error: string } {
  if (!catalogProduct || catalogProduct.status !== "active") {
    return { ok: false, error: "Produto inexistente ou inativo no catálogo." };
  }
  if (!Number.isInteger(item.priceCents) || item.priceCents <= 0) {
    return { ok: false, error: "Preço normal deve ser inteiro positivo em centavos." };
  }
  if (
    item.promoPriceCents !== undefined &&
    (!Number.isInteger(item.promoPriceCents) ||
      item.promoPriceCents <= 0 ||
      item.promoPriceCents >= item.priceCents)
  ) {
    return { ok: false, error: "Preço promocional deve ser maior que zero e menor que o normal." };
  }

  const extremeDeviationWarning =
    medianPriceCents !== null &&
    medianPriceCents > 0 &&
    (item.priceCents < medianPriceCents / 3 || item.priceCents > medianPriceCents * 3);

  return { ok: true, extremeDeviationWarning };
}
