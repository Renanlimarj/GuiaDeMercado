import { validateEan } from "./ean";

export const PRODUCT_CATEGORIES = [
  "Mercearia",
  "Hortifrúti",
  "Açougue e Peixaria",
  "Padaria e Confeitaria",
  "Frios e Laticínios",
  "Bebidas",
  "Congelados",
  "Higiene Pessoal",
  "Limpeza",
  "Utilidades Domésticas",
  "Pet Shop",
  "Bebês",
  "Outros",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];
export type ProductUnit = "g" | "kg" | "ml" | "L" | "un";
export type PriceBasis = "per_item" | "per_kg";

export interface ProductInput {
  readonly ean?: string;
  readonly isNonEan: boolean;
  readonly defaultPriceBasis?: PriceBasis;
  readonly name: string;
  readonly category: ProductCategory;
  readonly netQuantity: number;
  readonly unit: ProductUnit;
  readonly brand?: string;
  readonly description?: string;
}

export function validateProductInput(
  input: ProductInput,
  actorRole: "user" | "admin",
): { readonly ok: true } | { readonly ok: false; readonly error: string } {
  const name = input.name.trim();
  if (name.length < 2 || name.length > 150) {
    return { ok: false, error: "O nome do produto deve ter entre 2 e 150 caracteres." };
  }
  if (input.isNonEan && actorRole !== "admin") {
    return {
      ok: false,
      error: "Apenas administradores podem cadastrar itens sem código de barras.",
    };
  }
  if (!input.isNonEan) {
    const eanCheck = validateEan(input.ean ?? "");
    if (!eanCheck.ok) return eanCheck;
  }
  if (!Number.isFinite(input.netQuantity) || input.netQuantity <= 0) {
    return { ok: false, error: "A quantidade líquida deve ser maior que zero." };
  }
  if (input.unit === "un" && !Number.isInteger(input.netQuantity)) {
    return { ok: false, error: "Para unidade 'un', informe um número inteiro positivo." };
  }
  return { ok: true };
}
