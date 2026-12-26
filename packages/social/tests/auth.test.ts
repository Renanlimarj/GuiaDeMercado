import { describe, expect, it } from "vitest";
import {
  buildInitialProfileFromGoogle,
  mapGoogleAuthErrorToPtBr,
  sanitizeAuthRedirectPath,
} from "../src/index";

describe("@guiadesupermercados/social auth helpers", () => {
  it("normalizes initial profile from Google claims with fallback for missing/long values", () => {
    expect(
      buildInitialProfileFromGoogle({
        fullName: "Renan Lima",
        email: "renan.lima@gmail.com",
        avatarUrl: "https://lh3.googleusercontent.com/a/avatar",
      }),
    ).toEqual({
      displayName: "Renan Lima",
      handle: "renan.lima",
      avatarUrl: "https://lh3.googleusercontent.com/a/avatar",
      visibility: "public",
    });

    const fallback = buildInitialProfileFromGoogle({ fullName: "A", email: null });
    expect(fallback.displayName).toBe("Comprador");
    expect(fallback.handle.length).toBeGreaterThanOrEqual(3);
  });

  it("sanitizes post-auth redirect paths and blocks open redirects", () => {
    expect(sanitizeAuthRedirectPath("/listas/semana")).toBe("/listas/semana");
    expect(sanitizeAuthRedirectPath("https://evil.com")).toBe("/listas");
    expect(sanitizeAuthRedirectPath("//evil.com")).toBe("/listas");
    expect(sanitizeAuthRedirectPath("/\\evil")).toBe("/listas");
    expect(sanitizeAuthRedirectPath(null)).toBe("/listas");
  });

  it("maps OAuth error codes to friendly Brazilian Portuguese messages", () => {
    expect(mapGoogleAuthErrorToPtBr("cancelado")).toEqual({
      kind: "cancelled",
      message:
        "Você cancelou a entrada com o Google. Quando quiser, toque abaixo para tentar novamente.",
    });
    expect(mapGoogleAuthErrorToPtBr("access_denied")?.kind).toBe("cancelled");
    expect(mapGoogleAuthErrorToPtBr("falha")?.kind).toBe("exchange_failed");
    expect(mapGoogleAuthErrorToPtBr(null)).toBeNull();
  });
});
