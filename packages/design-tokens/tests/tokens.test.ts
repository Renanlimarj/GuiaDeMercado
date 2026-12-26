import { describe, expect, it } from "vitest";
import { BRAND_COLORS, BRAND_LAYOUT, BRAND_TYPOGRAPHY } from "../src/index";

describe("design tokens (Mercado de Bairro - Light Mode Only)", () => {
  it("enforces Light Mode only palette matching docs/design-system.md", () => {
    expect(BRAND_COLORS.themeMode).toBe("light");
    expect(BRAND_COLORS.primary).toBe("#C2412D");
    expect(BRAND_COLORS.primaryHover).toBe("#A63322");
    expect(BRAND_COLORS.primarySoft).toBe("#F9EBE8");
    expect(BRAND_COLORS.secondary).toBe("#2F5D50");
    expect(BRAND_COLORS.secondarySoft).toBe("#E8F0ED");
    expect(BRAND_COLORS.accent).toBe("#D97706");
    expect(BRAND_COLORS.accentSoft).toBe("#FEF3C7");
    expect(BRAND_COLORS.bg).toBe("#F8F6F2");
    expect(BRAND_COLORS.surface).toBe("#FFFFFF");
    expect(BRAND_COLORS.text).toBe("#1F1D1B");
  });

  it("enforces Plus Jakarta Sans with tabular numerals for prices", () => {
    expect(BRAND_TYPOGRAPHY.primaryFontFamily).toBe("Plus Jakarta Sans");
    expect(BRAND_TYPOGRAPHY.cssVariable).toBe("--font-plus-jakarta");
    expect(BRAND_TYPOGRAPHY.priceNumericVariant).toBe("tabular-nums");
  });

  it("enforces mobile-first 44px minimum touch target and light radii", () => {
    expect(BRAND_LAYOUT.minTouchTargetPx).toBe(44);
    expect(BRAND_LAYOUT.mobileMinViewportPx).toBe(320);
    expect(BRAND_LAYOUT.radiiPx).toEqual({
      sm: 4,
      md: 6,
      lg: 8,
      xl: 12,
    });
  });
});
