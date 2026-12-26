export type PriceFormatResult =
  { readonly ok: true; readonly value: string } | { readonly ok: false; readonly error: string };

/**
 * Formats an integer amount in cents into Brazilian Real (`R$ 0,00`) deterministically.
 */
export function formatPriceBRL(amountInCents: number): PriceFormatResult {
  if (!Number.isSafeInteger(amountInCents) || amountInCents < 0) {
    return {
      ok: false,
      error: "Valor monetário inválido: deve ser inteiro não negativo em centavos.",
    };
  }

  const reais = Math.floor(amountInCents / 100);
  const centavos = String(amountInCents % 100).padStart(2, "0");
  const integerFormatted = String(reais).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return {
    ok: true,
    value: `R$ ${integerFormatted},${centavos}`,
  };
}
