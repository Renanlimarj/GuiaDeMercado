export type EanValidationResult =
  { readonly ok: true; readonly ean: string } | { readonly ok: false; readonly error: string };

function computeGs1CheckDigit(digitsWithoutCheck: string): number {
  let sum = 0;
  const reversed = digitsWithoutCheck.split("").reverse();
  for (let i = 0; i < reversed.length; i++) {
    const digit = Number(reversed[i]);
    sum += i % 2 === 0 ? digit * 3 : digit;
  }
  return (10 - (sum % 10)) % 10;
}

export function validateEan(raw: string): EanValidationResult {
  const normalized = raw.replace(/[\s-]+/g, "");
  if (!/^(?:\d{8}|\d{13})$/.test(normalized)) {
    return { ok: false, error: "Informe um código de barras válido com 8 ou 13 dígitos." };
  }
  if (normalized.startsWith("2")) {
    return {
      ok: false,
      error:
        "Códigos iniciados por 2 são etiquetas internas de balança e não podem ser cadastrados.",
    };
  }
  const body = normalized.slice(0, -1);
  const expected = computeGs1CheckDigit(body);
  const actual = Number(normalized.at(-1));
  if (expected !== actual) {
    return { ok: false, error: "Dígito verificador do código de barras inválido." };
  }
  return { ok: true, ean: normalized };
}

export interface ExternalEanLookupResult {
  readonly name: string;
  readonly brand?: string;
  readonly category?: string;
}

export interface ExternalEanLookupAdapter {
  lookupByEan(ean: string): Promise<ExternalEanLookupResult | null>;
}

export class NullExternalEanLookupAdapter implements ExternalEanLookupAdapter {
  async lookupByEan(ean: string): Promise<null> {
    void ean;
    return null;
  }
}
