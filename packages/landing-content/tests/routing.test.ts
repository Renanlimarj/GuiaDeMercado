import { describe, expect, it } from "vitest";
import { resolveLandingActions, resolveLandingRouteDecision } from "../src/index";

describe("resolveLandingRouteDecision", () => {
  it("redirects authenticated users from root (/) to /listas", () => {
    expect(
      resolveLandingRouteDecision("root", { status: "authenticated", userId: "user-1" }),
    ).toEqual({
      kind: "redirect",
      destination: "/listas",
    });
  });

  it("renders guest mode on root (/) when unauthenticated or unavailable", () => {
    expect(resolveLandingRouteDecision("root", { status: "unauthenticated" })).toEqual({
      kind: "render",
      viewMode: "guest",
    });

    expect(
      resolveLandingRouteDecision("root", { status: "unavailable", reason: "timeout" }),
    ).toEqual({
      kind: "render",
      viewMode: "guest",
    });
  });

  it("keeps /sobre accessible for authenticated users without redirecting", () => {
    expect(
      resolveLandingRouteDecision("institutional", { status: "authenticated", userId: "user-1" }),
    ).toEqual({
      kind: "render",
      viewMode: "authenticated",
    });
  });
});

describe("resolveLandingActions", () => {
  it("returns guest actions in Brazilian Portuguese", () => {
    expect(resolveLandingActions("guest")).toEqual({
      primary: { label: "Criar conta", href: "/entrar?modo=criar" },
      secondary: { label: "Entrar", href: "/entrar" },
      openExploration: [
        { label: "Explorar produtos", href: "/produtos" },
        { label: "Ver inflação geral", href: "/inflacao" },
      ],
    });
  });

  it("returns authenticated actions pointing to /listas and /perfil", () => {
    expect(resolveLandingActions("authenticated")).toEqual({
      primary: { label: "Ir para minhas listas", href: "/listas" },
      secondary: { label: "Ver meu perfil", href: "/perfil" },
      openExploration: [
        { label: "Explorar produtos", href: "/produtos" },
        { label: "Ver inflação geral", href: "/inflacao" },
      ],
    });
  });
});
