import { describe, expect, it } from "vitest";
import { LANDING_CONTENT } from "../src/index";

describe("LANDING_CONTENT (Guia de Supermercados)", () => {
  it("uses the official brand name and value proposition", () => {
    expect(LANDING_CONTENT.brandName).toBe("Guia de Supermercados");
    expect(LANDING_CONTENT.tagline).toBe(
      "Sua lista de compras com o preço real antes de sair de casa.",
    );
  });

  it("defines the required internal navigation anchors in pt-BR", () => {
    expect(LANDING_CONTENT.navigation).toEqual([
      { label: "Como funciona", href: "#como-funciona" },
      { label: "Telas do aplicativo", href: "#telas-do-aplicativo" },
      { label: "Sobre nós", href: "#sobre-nos" },
    ]);
  });

  it("covers all core product benefits without technical jargon", () => {
    expect(LANDING_CONTENT.howItWorks.items.length).toBeGreaterThanOrEqual(4);
    const joined = LANDING_CONTENT.howItWorks.items
      .map((item) => `${item.title} ${item.description}`)
      .join(" ")
      .toLowerCase();

    expect(joined).toContain("lista");
    expect(joined).toContain("cupom fiscal");
    expect(joined).toContain("inflação");
    expect(joined).toContain("estrelas");
  });
});
