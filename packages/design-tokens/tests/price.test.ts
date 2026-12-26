import { describe, expect, it } from "vitest";
import { formatPriceBRL } from "../src/index";

describe("formatPriceBRL", () => {
  it("formats cents into Brazilian Real currency with space after R$ and comma", () => {
    expect(formatPriceBRL(0)).toEqual({ ok: true, value: "R$ 0,00" });
    expect(formatPriceBRL(1290)).toEqual({ ok: true, value: "R$ 12,90" });
    expect(formatPriceBRL(124850)).toEqual({ ok: true, value: "R$ 1.248,50" });
  });

  it("rejects negative, NaN, or non-integer values with typed error", () => {
    expect(formatPriceBRL(-1)).toEqual({
      ok: false,
      error: "Valor monetário inválido: deve ser inteiro não negativo em centavos.",
    });
    expect(formatPriceBRL(Number.NaN)).toEqual({
      ok: false,
      error: "Valor monetário inválido: deve ser inteiro não negativo em centavos.",
    });
    expect(formatPriceBRL(12.5)).toEqual({
      ok: false,
      error: "Valor monetário inválido: deve ser inteiro não negativo em centavos.",
    });
  });
});
