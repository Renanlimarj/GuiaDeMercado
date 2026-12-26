import { describe, expect, it } from "vitest";
import { ABOUT_US_CONTENT, LANDING_CONTENT } from "../src/index";

describe("ABOUT_US_CONTENT (isolated Sobre nós module)", () => {
  it("exposes a dedicated #sobre-nos section matching LANDING_CONTENT.aboutUs", () => {
    expect(ABOUT_US_CONTENT.anchorId).toBe("sobre-nos");
    expect(ABOUT_US_CONTENT.title).toBe("Sobre nós");
    expect(LANDING_CONTENT.aboutUs).toEqual(ABOUT_US_CONTENT);
  });

  it("provides publish-ready Portuguese copy with zero lorem ipsum or technical placeholders", () => {
    expect(ABOUT_US_CONTENT.missionLead.length).toBeGreaterThan(20);
    expect(ABOUT_US_CONTENT.originStoryParagraphs.length).toBeGreaterThanOrEqual(1);

    const allText = [
      ABOUT_US_CONTENT.title,
      ABOUT_US_CONTENT.missionLead,
      ABOUT_US_CONTENT.originStoryTitle,
      ...ABOUT_US_CONTENT.originStoryParagraphs,
    ]
      .join(" ")
      .toLowerCase();

    expect(allText).not.toContain("lorem ipsum");
    expect(allText).not.toMatch(/\btodo\b/i);
    expect(allText).not.toContain("[");
  });
});
