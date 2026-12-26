import {
  resolveLandingActions,
  type LandingPageContent,
} from "@guiadesupermercados/landing-content";
import { AboutUsSection } from "./AboutUsSection";
import { FinalCalloutSection } from "./FinalCalloutSection";
import { HeroSection } from "./HeroSection";
import { HowItWorksSection } from "./HowItWorksSection";
import { LandingFooter } from "./LandingFooter";
import { LandingHeader } from "./LandingHeader";
import { SystemShowcaseSection } from "./SystemShowcaseSection";

export interface LandingPageProps {
  readonly content: LandingPageContent;
  readonly viewMode: "guest" | "authenticated";
}

export function LandingPage({ content, viewMode }: LandingPageProps) {
  const actions = resolveLandingActions(viewMode);

  return (
    <div className="min-h-dvh bg-bg text-text">
      <LandingHeader
        brandName={content.brandName}
        navigation={content.navigation}
        actions={actions}
        viewMode={viewMode}
      />
      <main>
        <HeroSection hero={content.hero} actions={actions} viewMode={viewMode} />
        <HowItWorksSection content={content.howItWorks} />
        <SystemShowcaseSection content={content.showcase} />
        <AboutUsSection content={content.aboutUs} />
        <FinalCalloutSection content={content.finalCallout} actions={actions} />
      </main>
      <LandingFooter
        brandName={content.brandName}
        navigation={content.navigation}
        footer={content.footer}
      />
    </div>
  );
}
