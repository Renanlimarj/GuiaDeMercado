import { describe, expect, it } from "vitest";
import { FORBIDDEN_UI_TERMS, findForbiddenUiTerms } from "../src/index";

describe("copy-guard (Zero English in UI)", () => {
  it("exposes forbidden terms list including English UX jargon and lorem ipsum", () => {
    expect(FORBIDDEN_UI_TERMS).toContain("lorem ipsum");
    expect(FORBIDDEN_UI_TERMS).toContain("login");
    expect(FORBIDDEN_UI_TERMS).toContain("dashboard");
    expect(FORBIDDEN_UI_TERMS).toContain("check-in");
  });

  it("returns empty array for compliant Brazilian Portuguese copy", () => {
    const copy =
      "Sua lista de compras com o preço real antes de sair de casa. Criar conta ou entrar no Guia de Supermercados.";
    expect(findForbiddenUiTerms(copy)).toEqual([]);
  });

  it("detects forbidden English terms case-insensitively with word boundaries", () => {
    expect(findForbiddenUiTerms("Faça Login no Dashboard para ver o Ranking")).toEqual([
      "login",
      "dashboard",
      "ranking",
    ]);
    expect(findForbiddenUiTerms("Texto com Lorem Ipsum aqui")).toEqual(["lorem ipsum"]);
  });

  it("does not trigger false positives on valid Portuguese substrings", () => {
    expect(findForbiddenUiTerms("Produtos salvos e listas atualizadas com foco")).toEqual([]);
  });
});
