"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { mapGoogleAuthErrorToPtBr, sanitizeAuthRedirectPath } from "@guiadesupermercados/social";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { BrandMark } from "@/components/ui/BrandMark";

function EntrarContent() {
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const queryError = mapGoogleAuthErrorToPtBr(searchParams.get("erro"));
  const errorMessage = localError ?? queryError?.message ?? null;
  const nextPath = sanitizeAuthRedirectPath(searchParams.get("next"));

  async function handleGoogleSignIn() {
    setLocalError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setLocalError(
        mapGoogleAuthErrorToPtBr("missing_config")?.message ??
          "Conexão com o serviço de acesso ainda não configurada.",
      );
      return;
    }

    setIsLoading(true);
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });

    if (error) {
      setIsLoading(false);
      setLocalError(
        mapGoogleAuthErrorToPtBr("falha")?.message ??
          "Não foi possível iniciar o acesso com o Google agora. Tente novamente.",
      );
    }
  }

  return (
    <div className="min-h-dvh bg-bg text-text">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <BrandMark />
          <Link
            href="/sobre"
            className="inline-flex min-h-[44px] min-w-[44px] items-center rounded-[var(--radius-md)] px-3 text-sm font-semibold text-text-muted hover:bg-surface-muted hover:text-text"
          >
            Sobre nós
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-md flex-col gap-6 px-4 py-12">
        <div className="rounded-[var(--radius-xl)] border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
          <span className="inline-flex w-fit items-center rounded-[var(--radius-sm)] bg-secondary-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-secondary">
            Acesso rápido e seguro
          </span>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-text">
            Entrar ou criar conta
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-text-muted">
            Use sua conta do Google para salvar listas de compras, registrar preços reais nos
            mercados e acompanhar sua inflação pessoal — sem precisar lembrar de novas senhas.
          </p>

          {errorMessage ? (
            <div
              role="alert"
              className="mt-4 rounded-[var(--radius-md)] border border-primary/30 bg-primary-soft p-3 text-sm font-medium text-primary-hover"
            >
              {errorMessage}
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-primary px-4 py-3 text-sm font-semibold text-white shadow-[var(--shadow-card)] transition-colors hover:bg-primary-hover disabled:opacity-60"
          >
            {isLoading ? "Abrindo conta do Google..." : "Continuar com o Google"}
          </button>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-text-muted">
            <Link
              href="/produtos"
              className="inline-flex min-h-[44px] items-center font-semibold text-secondary hover:underline"
            >
              Explorar produtos sem conta
            </Link>
            <Link
              href="/inflacao"
              className="inline-flex min-h-[44px] items-center font-semibold text-secondary hover:underline"
            >
              Ver inflação geral
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function EntrarPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-bg" />}>
      <EntrarContent />
    </Suspense>
  );
}
