import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const FORBIDDEN_TERMS = [
  "lorem ipsum",
  "landing page",
  "shopping list",
  "checklist",
  "dashboard",
  "login",
  "sign up",
  "signup",
  "check-in",
  "checkin",
  "ranking",
  "feed",
];

test.describe("Página Inicial Institucional — Guia de Supermercados", () => {
  test("exibe proposta de valor, ações principais e zero rolagem horizontal", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByText("Sua lista de compras com o preço real antes de sair de casa."),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Criar conta" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Entrar" }).first()).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    expect(hasHorizontalOverflow).toBe(false);
  });

  test("mantém alvos de toque >= 44x44px em links e botões interativos", async ({ page }) => {
    await page.goto("/");

    const interactiveBoxes = await page.evaluate(() => {
      const elements = Array.from(document.querySelectorAll("a, button"));
      return elements
        .filter((el) => {
          const rect = el.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        })
        .map((el) => {
          const rect = el.getBoundingClientRect();
          return {
            text: el.textContent?.trim() ?? "",
            width: rect.width,
            height: rect.height,
          };
        });
    });

    for (const box of interactiveBoxes) {
      expect(box.height, `Altura insuficiente em "${box.text}"`).toBeGreaterThanOrEqual(44);
      expect(box.width, `Largura insuficiente em "${box.text}"`).toBeGreaterThanOrEqual(44);
    }
  });

  test("exibe ao menos 4 telas do aplicativo e degrada com legenda quando imagens falham", async ({
    page,
  }) => {
    await page.goto("/");
    const showcaseImages = page.locator("#telas-do-aplicativo img");
    await expect(showcaseImages).toHaveCount(4);

    await page.route(/images\/landing|_next\/image.*landing/i, (route) => route.abort());
    await page.goto("/");
    await page.locator("#telas-do-aplicativo").scrollIntoViewIfNeeded();

    await expect(page.getByText("Prévia visual indisponível no momento").first()).toBeVisible();
  });

  test("navega até a seção Sobre nós sem textos genéricos e respeita redução de movimento", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    await page.getByRole("link", { name: "Sobre nós" }).first().click();
    await expect(page.locator("#sobre-nos")).toBeInViewport();
    await expect(page.locator("#sobre-nos")).not.toContainText(/lorem ipsum/i);
  });

  test("mantém Modo Claro exclusivo mesmo com preferência escura do sistema e zero inglês", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");

    const styles = await page.evaluate(() => {
      const bodyStyle = window.getComputedStyle(document.body);
      return {
        backgroundColor: bodyStyle.backgroundColor,
        colorScheme: window.getComputedStyle(document.documentElement).colorScheme,
        text: document.body.innerText.toLowerCase(),
      };
    });

    expect(styles.backgroundColor).toBe("rgb(248, 246, 242)");
    expect(styles.colorScheme).toBe("light");

    for (const term of FORBIDDEN_TERMS) {
      const regex = new RegExp(`\\b${term}\\b`, "i");
      expect(regex.test(styles.text), `Termo proibido encontrado: ${term}`).toBe(false);
    }

    const axeResults = await new AxeBuilder({ page }).analyze();
    const seriousOrCritical = axeResults.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(seriousOrCritical).toEqual([]);
  });

  test("mantém /sobre acessível e todas as rotas ligadas respondendo HTTP 200", async ({
    page,
  }) => {
    const routes = ["/sobre", "/entrar", "/produtos", "/inflacao", "/listas", "/perfil"];
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), `Rota ${route} retornou status inválido`).toBe(200);
    }
  });
});
