import Link from "next/link";
import { Award, Store, TrendingUp, Users } from "lucide-react";
import { SignOutButton } from "@/components/auth/SignOutButton";

export default function PerfilPage() {
  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-base font-bold text-primary-hover">
              GS
            </span>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-text">Meu perfil</h1>
              <p className="text-xs text-text-muted">
                Perfil público • Supermercados favoritos (0/20)
              </p>
            </div>
          </div>
          <SignOutButton />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/ranking"
          className="flex min-h-[56px] items-center gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--shadow-card)] hover:bg-surface-muted/40"
        >
          <Award className="h-5 w-5 text-primary" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-text">Mais ativos e pontos</p>
            <p className="text-xs text-text-muted">Extrato de pontuação e comparativo</p>
          </div>
        </Link>

        <Link
          href="/inflacao"
          className="flex min-h-[56px] items-center gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--shadow-card)] hover:bg-surface-muted/40"
        >
          <TrendingUp className="h-5 w-5 text-secondary" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-text">Minha inflação (IBGE)</p>
            <p className="text-xs text-text-muted">Comparativo pessoal e geral</p>
          </div>
        </Link>

        <Link
          href="/mercados"
          className="flex min-h-[56px] items-center gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--shadow-card)] hover:bg-surface-muted/40"
        >
          <Store className="h-5 w-5 text-secondary" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-text">Supermercados favoritos</p>
            <p className="text-xs text-text-muted">Gerencie até 20 mercados próximos</p>
          </div>
        </Link>

        <Link
          href="/buscar"
          className="flex min-h-[56px] items-center gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--shadow-card)] hover:bg-surface-muted/40"
        >
          <Users className="h-5 w-5 text-primary" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-text">Seguidores e atividades</p>
            <p className="text-xs text-text-muted">Encontre pessoas pelo identificador</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
