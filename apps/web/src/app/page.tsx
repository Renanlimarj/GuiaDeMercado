import { redirect } from "next/navigation";
import { LANDING_CONTENT, resolveLandingRouteDecision } from "@guiadesupermercados/landing-content";
import { LandingPage } from "@/components/landing/LandingPage";
import { getViewerSessionState } from "@/lib/supabase/session";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getViewerSessionState();
  const decision = resolveLandingRouteDecision("root", session);

  if (decision.kind === "redirect") {
    redirect(decision.destination);
  }

  return <LandingPage content={LANDING_CONTENT} viewMode={decision.viewMode} />;
}
