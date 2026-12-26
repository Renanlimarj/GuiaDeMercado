import { LANDING_CONTENT, resolveLandingRouteDecision } from "@guiadesupermercados/landing-content";
import { LandingPage } from "@/components/landing/LandingPage";
import { getViewerSessionState } from "@/lib/supabase/session";

export const dynamic = "force-dynamic";

export default async function SobrePage() {
  const session = await getViewerSessionState();
  const decision = resolveLandingRouteDecision("institutional", session);
  const viewMode = decision.kind === "render" ? decision.viewMode : "guest";

  return <LandingPage content={LANDING_CONTENT} viewMode={viewMode} />;
}
