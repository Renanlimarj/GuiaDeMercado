import { NextResponse } from "next/server";
import { resolvePostAuthRedirect } from "@/lib/supabase/auth-helpers";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function resolvePublicOrigin(request: Request, fallbackOrigin: string): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  if (!forwardedHost) {
    return fallbackOrigin;
  }
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? "https";
  return `${forwardedProto}://${forwardedHost}`;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const publicOrigin = resolvePublicOrigin(request, url.origin);
  const errorParam = url.searchParams.get("error");
  const code = url.searchParams.get("code");
  const nextPath = resolvePostAuthRedirect(url.searchParams.get("next"));

  if (errorParam) {
    const erroSlug = errorParam === "access_denied" ? "cancelado" : "falha";
    const failUrl = new URL("/entrar", publicOrigin);
    failUrl.searchParams.set("erro", erroSlug);
    failUrl.searchParams.set("next", nextPath);
    return NextResponse.redirect(failUrl);
  }

  if (code) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        const failUrl = new URL("/entrar", publicOrigin);
        failUrl.searchParams.set("erro", "falha");
        failUrl.searchParams.set("next", nextPath);
        return NextResponse.redirect(failUrl);
      }
    }
  }

  return NextResponse.redirect(new URL(nextPath, publicOrigin));
}
