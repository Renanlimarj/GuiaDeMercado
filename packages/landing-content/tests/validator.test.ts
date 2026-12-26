import { describe, expect, it } from "vitest";
import { LANDING_CONTENT, validateLandingContent } from "../src/index";

describe("validateLandingContent", () => {
  it("validates the canonical LANDING_CONTENT with >= 4 showcase screens and zero English terms", () => {
    expect(LANDING_CONTENT.showcase.screens.length).toBeGreaterThanOrEqual(4);
    expect(validateLandingContent(LANDING_CONTENT)).toEqual({ valid: true });
  });

  it("rejects forbidden English terms, lorem ipsum, or fewer than 4 showcase screens", () => {
    const invalid = {
      ...LANDING_CONTENT,
      hero: {
        ...LANDING_CONTENT.hero,
        title: "Sua Landing Page de compras",
      },
      showcase: {
        ...LANDING_CONTENT.showcase,
        screens: LANDING_CONTENT.showcase.screens.slice(0, 2),
      },
    };

    const result = validateLandingContent(invalid);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.violations.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("rejects malformed illustrative prices that do not follow R$ 0,00 format", () => {
    const firstScreen = LANDING_CONTENT.showcase.screens[0]!;
    const invalid = {
      ...LANDING_CONTENT,
      showcase: {
        ...LANDING_CONTENT.showcase,
        screens: [
          {
            ...firstScreen,
            illustrativePrices: ["$12.90"],
          },
          ...LANDING_CONTENT.showcase.screens.slice(1),
        ],
      },
    };

    const result = validateLandingContent(invalid);
    expect(result.valid).toBe(false);
  });
});
