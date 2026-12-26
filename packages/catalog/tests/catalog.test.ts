import { describe, expect, it } from "vitest";
import { NullExternalEanLookupAdapter, validateEan, validateProductInput } from "../src/index";

describe("@guiadesupermercados/catalog", () => {
  it("validates EAN-13/EAN-8 check digits, preserves leading zeros, and rejects prefix 2", () => {
    expect(validateEan("7891000100103")).toEqual({ ok: true, ean: "7891000100103" });
    expect(validateEan("07891007")).toEqual({ ok: true, ean: "07891007" });
    expect(validateEan("2000123456789").ok).toBe(false);
    expect(validateEan("7891000100100").ok).toBe(false);
  });

  it("blocks non-EAN product creation for standard users and allows for admins", () => {
    const baseInput = {
      name: "Banana Prata",
      category: "Hortifrúti" as const,
      netQuantity: 1,
      unit: "kg" as const,
      isNonEan: true,
      defaultPriceBasis: "per_kg" as const,
    };

    expect(validateProductInput(baseInput, "user").ok).toBe(false);
    expect(validateProductInput(baseInput, "admin").ok).toBe(true);
  });

  it("provides a non-blocking null external lookup adapter in v1", async () => {
    const adapter = new NullExternalEanLookupAdapter();
    expect(await adapter.lookupByEan("7891000100103")).toBeNull();
  });
});
