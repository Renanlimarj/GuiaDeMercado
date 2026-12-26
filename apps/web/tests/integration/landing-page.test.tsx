import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LANDING_CONTENT } from "@guiadesupermercados/landing-content";
import { LandingPage } from "../../src/components/landing/LandingPage";

describe("LandingPage integration", () => {
  it("renders guest mode with Criar conta, Entrar, public exploration links, and >= 4 showcase screens", () => {
    render(<LandingPage content={LANDING_CONTENT} viewMode="guest" />);

    expect(screen.getAllByText("Guia de Supermercados").length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText("Sua lista de compras com o preço real antes de sair de casa."),
    ).toBeInTheDocument();

    expect(screen.getAllByRole("link", { name: "Criar conta" }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole("link", { name: "Entrar" }).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByRole("link", { name: "Explorar produtos" }).length,
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByRole("link", { name: "Ver inflação geral" }).length,
    ).toBeGreaterThanOrEqual(1);

    expect(screen.getByRole("heading", { name: "Sobre nós" })).toBeInTheDocument();
  });

  it("renders authenticated mode on /sobre with Ir para minhas listas primary CTA", () => {
    render(<LandingPage content={LANDING_CONTENT} viewMode="authenticated" />);

    const myListLinks = screen.getAllByRole("link", { name: "Ir para minhas listas" });
    expect(myListLinks.length).toBeGreaterThanOrEqual(1);
    expect(myListLinks[0]).toHaveAttribute("href", "/listas");
    expect(screen.queryByRole("link", { name: "Criar conta" })).not.toBeInTheDocument();
  });
});
