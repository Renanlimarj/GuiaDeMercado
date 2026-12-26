import Link from "next/link";

export default async function PerfilPublicoPage({
  params,
}: {
  readonly params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
        <h1 className="text-xl font-bold tracking-tight text-text">@{handle}</h1>
        <p className="mt-1 text-sm text-text-muted">Perfil comunitário no Guia de Supermercados.</p>
        <Link
          href="/perfil"
          className="mt-4 inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] border border-border-strong px-4 text-sm font-semibold text-text hover:bg-surface-muted"
        >
          Voltar para meu perfil
        </Link>
      </div>
    </div>
  );
}
