/**
 * Immutable domain models for Guia de Supermercados landing page (`009-main-landing-page`).
 * Constrained fields mirror `specs/009-main-landing-page/data-model.md`.
 */

export interface NavAnchorItem {
  readonly label: string;
  readonly href: `#${string}`;
}

export interface HeroContent {
  readonly badge: string;
  readonly title: string;
  readonly subtitle: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly imageWidth: number;
  readonly imageHeight: number;
  readonly imageCaption: string;
}

export interface FeatureBenefitItem {
  readonly id: string;
  readonly iconName: "lista" | "preco" | "cupom" | "inflacao" | "estrela";
  readonly title: string;
  readonly description: string;
}

export interface HowItWorksSection {
  readonly anchorId: "como-funciona";
  readonly title: string;
  readonly subtitle: string;
  readonly items: readonly FeatureBenefitItem[];
}

export interface SystemShowcaseScreen {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly width: number;
  readonly height: number;
  readonly caption: string;
  readonly illustrativePrices?: readonly string[];
}

export interface ShowcaseSection {
  readonly anchorId: "telas-do-aplicativo";
  readonly title: string;
  readonly subtitle: string;
  readonly screens: readonly SystemShowcaseScreen[];
}

export interface AboutUsSection {
  readonly anchorId: "sobre-nos";
  readonly title: "Sobre nós";
  readonly missionLead: string;
  readonly originStoryTitle: string;
  readonly originStoryParagraphs: readonly string[];
  readonly isOriginStoryPending: boolean;
}

export interface FinalCalloutSection {
  readonly title: string;
  readonly description: string;
}

export interface FooterLinkItem {
  readonly label: string;
  readonly href: string;
}

export interface FooterContent {
  readonly summary: string;
  readonly navigationTitle: string;
  readonly publicLinksTitle: string;
  readonly publicLinks: readonly FooterLinkItem[];
  readonly copyright: string;
}

export interface LandingPageContent {
  readonly brandName: string;
  readonly tagline: string;
  readonly navigation: readonly NavAnchorItem[];
  readonly hero: HeroContent;
  readonly howItWorks: HowItWorksSection;
  readonly showcase: ShowcaseSection;
  readonly aboutUs: AboutUsSection;
  readonly finalCallout: FinalCalloutSection;
  readonly footer: FooterContent;
}

export type ViewerSessionState =
  | { readonly status: "authenticated"; readonly userId: string }
  | { readonly status: "unauthenticated" }
  | { readonly status: "unavailable"; readonly reason: "missing_config" | "timeout" | "error" };

export type LandingRouteKind = "root" | "institutional";

export type LandingRouteDecision =
  | { readonly kind: "redirect"; readonly destination: "/listas" }
  | { readonly kind: "render"; readonly viewMode: "guest" | "authenticated" };

export interface ActionLinkDescriptor {
  readonly label: string;
  readonly href: string;
}

export interface LandingActionSet {
  readonly primary: ActionLinkDescriptor;
  readonly secondary: ActionLinkDescriptor;
  readonly openExploration: readonly ActionLinkDescriptor[];
}
