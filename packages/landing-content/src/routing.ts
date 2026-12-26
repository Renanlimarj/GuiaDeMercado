import type {
  LandingActionSet,
  LandingRouteDecision,
  LandingRouteKind,
  ViewerSessionState,
} from "./types";

/**
 * Pure route decision resolver for `/` ("root") and `/sobre` ("institutional").
 */
export function resolveLandingRouteDecision(
  route: LandingRouteKind,
  session: ViewerSessionState,
): LandingRouteDecision {
  if (route === "root" && session.status === "authenticated") {
    return {
      kind: "redirect",
      destination: "/listas",
    };
  }

  if (route === "institutional" && session.status === "authenticated") {
    return {
      kind: "render",
      viewMode: "authenticated",
    };
  }

  return {
    kind: "render",
    viewMode: "guest",
  };
}

/**
 * Resolves Brazilian Portuguese CTA labels and destinations based on view mode.
 */
export function resolveLandingActions(viewMode: "guest" | "authenticated"): LandingActionSet {
  const openExploration = Object.freeze([
    { label: "Explorar produtos", href: "/produtos" },
    { label: "Ver inflação geral", href: "/inflacao" },
  ]);

  if (viewMode === "authenticated") {
    return {
      primary: { label: "Ir para minhas listas", href: "/listas" },
      secondary: { label: "Ver meu perfil", href: "/perfil" },
      openExploration,
    };
  }

  return {
    primary: { label: "Criar conta", href: "/entrar?modo=criar" },
    secondary: { label: "Entrar", href: "/entrar" },
    openExploration,
  };
}
