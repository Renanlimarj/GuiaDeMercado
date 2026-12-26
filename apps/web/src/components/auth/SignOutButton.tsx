"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSignOut() {
    setIsLoading(true);
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/entrar");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isLoading}
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[var(--radius-md)] border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-text transition-colors hover:bg-surface-muted disabled:opacity-60"
    >
      <LogOut className="h-4 w-4 text-primary" aria-hidden="true" />
      <span>{isLoading ? "Saindo..." : "Sair"}</span>
    </button>
  );
}
