import { render } from "@testing-library/react";
import { axe } from "vitest-axe";
import { describe, expect, it } from "vitest";
import { findForbiddenUiTerms } from "@guiadesupermercados/design-tokens";
import { LANDING_CONTENT } from "@guiadesupermercados/landing-content";
import { LandingPage } from "../../src/components/landing/LandingPage";

describe("LandingPage accessibility & Brazilian Portuguese copy", () => {
  it("has zero WCAG 2.1 AA violations via axe-core", async () => {
    const { container } = render(<LandingPage content={LANDING_CONTENT} viewMode="guest" />);
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });

  it("contains zero forbidden English terms or lorem ipsum in rendered DOM text", () => {
    const { container } = render(<LandingPage content={LANDING_CONTENT} viewMode="guest" />);
    const textContent = container.textContent ?? "";
    expect(findForbiddenUiTerms(textContent)).toEqual([]);
  });
});
