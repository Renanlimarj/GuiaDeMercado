import { describe, expect, it } from "vitest";
import {
  canViewPrivateProfileSection,
  deriveMacroRegionFromUf,
  rankNearbySupermarkets,
  validateHandle,
  validateProfileInput,
} from "../src/index";

describe("@guiadesupermercados/social", () => {
  it("validates @handle rules and profile display name", () => {
    expect(validateHandle("Maria.Silva_01")).toEqual({ ok: true, normalized: "maria.silva_01" });
    expect(validateHandle("ab").ok).toBe(false);
    expect(validateHandle("maria..silva").ok).toBe(false);
    expect(validateProfileInput({ displayName: "M", handle: "maria" }).ok).toBe(false);
  });

  it("derives Brazilian macro-region from UF", () => {
    expect(deriveMacroRegionFromUf("rj")).toBe("Sudeste");
    expect(deriveMacroRegionFromUf("BA")).toBe("Nordeste");
    expect(deriveMacroRegionFromUf("AM")).toBe("Norte");
    expect(deriveMacroRegionFromUf("PR")).toBe("Sul");
    expect(deriveMacroRegionFromUf("GO")).toBe("Centro-Oeste");
  });

  it("ranks nearby supermarkets within 2km and highlights single <=150m match when GPS accuracy <=300m", () => {
    const stores = [
      { id: "s1", name: "Mercado Perto", latitude: -22.9068, longitude: -43.1729 },
      { id: "s2", name: "Mercado Médio", latitude: -22.915, longitude: -43.1729 },
      { id: "s3", name: "Mercado Longe", latitude: -22.95, longitude: -43.1729 },
    ];

    const ranked = rankNearbySupermarkets(
      { latitude: -22.9069, longitude: -43.1729, accuracyMeters: 40 },
      stores,
    );

    expect(ranked.nearby.map((s) => s.id)).toEqual(["s1", "s2"]);
    expect(ranked.likelyHereId).toBe("s1");
  });

  it("enforces private profile visibility for non-followers", () => {
    expect(canViewPrivateProfileSection("u2", "u1", "private", "none")).toBe(false);
    expect(canViewPrivateProfileSection("u2", "u1", "private", "approved")).toBe(true);
    expect(canViewPrivateProfileSection("u1", "u1", "private", "none")).toBe(true);
  });
});
