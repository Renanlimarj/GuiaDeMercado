import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ShowcaseImage } from "../../src/components/landing/ShowcaseImage";

describe("ShowcaseImage", () => {
  it("declares intrinsic width and height and renders a Portuguese fallback caption when loading fails", () => {
    render(
      <ShowcaseImage
        src="/images/landing/tela-inexistente.svg"
        alt="Prévia da lista de compras por categorias"
        width={360}
        height={640}
        caption="Lista de compras organizada por corredores com preços reais."
      />,
    );

    const img = screen.getByRole("img", {
      name: "Prévia da lista de compras por categorias",
    });
    expect(img).toHaveAttribute("width", "360");
    expect(img).toHaveAttribute("height", "640");

    fireEvent.error(img);

    expect(
      screen.getByText("Lista de compras organizada por corredores com preços reais."),
    ).toBeInTheDocument();
    expect(screen.getByText("Prévia visual indisponível no momento")).toBeInTheDocument();
  });
});
