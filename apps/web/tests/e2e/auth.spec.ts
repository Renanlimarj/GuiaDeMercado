import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Autenticação Google (/entrar)", () => {
  test("exibe botão Google, aviso amigável em ?erro=cancelado, alvos >= 44px e Modo Claro", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/entrar?erro=cancelado&next=/listas/semana");

    await expect(page.getByRole("button", { name: /Continuar com o Google/i })).toBeVisible();
    await expect(page.getByText(/Você cancelou a entrada com o Google/i)).toBeVisible();
    await expect(page.getByRole("link", { name: "Explorar produtos sem conta" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Ver inflação geral" })).toBeVisible();

    const btnBox = await page
      .getByRole("button", { name: /Continuar com o Google/i })
      .boundingBox();
    expect(btnBox?.height ?? 0).toBeGreaterThanOrEqual(44);

    const axeResults = await new AxeBuilder({ page }).analyze();
    expect(
      axeResults.violations.filter((v) => v.impact === "serious" || v.impact === "critical"),
    ).toEqual([]);
  });
});
