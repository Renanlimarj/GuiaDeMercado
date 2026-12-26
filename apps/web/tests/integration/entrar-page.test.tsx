import { render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import { describe, expect, it, vi } from "vitest";
import { findForbiddenUiTerms } from "@guiadesupermercados/design-tokens";
import EntrarPage from "../../src/app/entrar/page";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("erro=cancelado&next=/listas/semana"),
}));

describe("/entrar page", () => {
  it("renders Google-only sign-in, cancellation message in pt-BR, zero English, and passes axe-core", async () => {
    const { container } = render(<EntrarPage />);

    expect(screen.getByRole("button", { name: /Continuar com o Google/i })).toBeInTheDocument();
    expect(screen.getByText(/Você cancelou a entrada com o Google/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/senha/i)).not.toBeInTheDocument();

    expect(findForbiddenUiTerms(container.textContent ?? "")).toEqual([]);
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });
});
