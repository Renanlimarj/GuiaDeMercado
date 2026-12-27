import { expect, test } from "@playwright/test";

test.describe("Fluxos completos do aplicativo — Ondas 1 a 3", () => {
  test("navega pelas 4 abas inferiores e acessa compra ativa com check-in manual", async ({
    page,
  }) => {
    await page.goto("/listas");
    await expect(page.getByRole("heading", { name: "Minhas listas" })).toBeVisible();

    const nav = page.getByRole("navigation", { name: "Navegação do aplicativo" });
    await expect(nav.getByRole("link", { name: "Listas" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Mercados" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Buscar" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Perfil" })).toBeVisible();

    await page.getByRole("link", { name: /Compras da semana/i }).click();
    await expect(page.getByText("Registrar visita ao mercado")).toBeVisible();

    await page.getByRole("button", { name: /Mercado Bom Preço/i }).click();
    await expect(page.getByText(/Mercado atual: Mercado Bom Preço/i)).toBeVisible();

    await page.getByRole("button", { name: /Azeite extravirgem 500ml/i }).click();
    await page.getByRole("button", { name: "Confirmar preço" }).click();
    await expect(
      page.getByRole("button", { name: "Desfazer Azeite extravirgem 500ml" }),
    ).toBeVisible();
  });

  test("permite criar nova lista e adicionar novos itens por categoria", async ({ page }) => {
    await page.goto("/listas");
    await page.getByRole("link", { name: "Nova lista" }).click();

    await expect(page.getByText("Nenhum item na lista ainda")).toBeVisible();

    await page.getByLabel("Nome do item").fill("Pão francês");
    await page.getByLabel("Categoria").selectOption("Padaria e Confeitaria");
    await page.getByLabel("Tipo de preço").selectOption("per_kg");
    await page.getByLabel("Preço estimado (opcional)").fill("14,90");
    await page.getByRole("button", { name: "Adicionar à lista" }).click();

    await expect(page.getByRole("heading", { name: "Padaria e Confeitaria" })).toBeVisible();
    await expect(page.getByText("Pão francês")).toBeVisible();
  });

  test("permite avaliar mercado de 1 a 5 estrelas sem comentários e consultar inflação, cupom e docs API", async ({
    page,
  }) => {
    await page.goto("/mercados/s1");
    await page.getByRole("button", { name: "5 estrelas" }).click();
    await expect(page.getByText("Nota 5 de 5 registrada para este mercado.")).toBeVisible();

    await page.goto("/ranking");
    await expect(page.getByRole("heading", { name: "Mais ativos neste mês" })).toBeVisible();

    await page.goto("/inflacao");
    await expect(page.getByRole("heading", { name: "Inflação pessoal e geral" })).toBeVisible();

    await page.goto("/cupom");
    await expect(page.getByRole("heading", { name: "Ler cupom fiscal" })).toBeVisible();

    await page.goto("/docs-api");
    await expect(
      page.getByRole("heading", { name: "Documentação da API de Supermercados Parceiros" }),
    ).toBeVisible();
  });
});
