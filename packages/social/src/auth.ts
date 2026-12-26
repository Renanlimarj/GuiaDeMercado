import type { ProfileVisibility } from "./profile";

export interface InitialGoogleProfileInput {
  readonly fullName?: string | null;
  readonly email?: string | null;
  readonly avatarUrl?: string | null;
}

export interface NormalizedProfileSeed {
  readonly displayName: string;
  readonly handle: string;
  readonly avatarUrl: string | null;
  readonly visibility: ProfileVisibility;
}

export type GoogleAuthErrorKind = "cancelled" | "exchange_failed" | "missing_config" | "unknown";

export function buildInitialProfileFromGoogle(
  input: InitialGoogleProfileInput,
): NormalizedProfileSeed {
  const emailPrefix = (input.email ?? "").split("@")[0]?.trim() ?? "";
  const rawName = (input.fullName ?? "").trim() || emailPrefix || "Comprador";
  const clampedName = rawName.slice(0, 80);
  const displayName = clampedName.length >= 2 ? clampedName : "Comprador";

  let baseHandle = (emailPrefix || displayName)
    .toLowerCase()
    .replace(/[^a-z0-9._]+/g, "")
    .replace(/[._]{2,}/g, ".")
    .replace(/^[._]+|[._]+$/g, "");

  if (baseHandle.length < 3) {
    baseHandle = "comprador";
  }

  return {
    displayName,
    handle: baseHandle.slice(0, 30),
    avatarUrl: input.avatarUrl?.trim() || null,
    visibility: "public",
  };
}

export function sanitizeAuthRedirectPath(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//") || rawNext.includes("\\")) {
    return "/listas";
  }
  return rawNext;
}

export function mapGoogleAuthErrorToPtBr(
  errorCode: string | null,
): { readonly kind: GoogleAuthErrorKind; readonly message: string } | null {
  if (!errorCode) return null;

  const normalized = errorCode.trim().toLowerCase();
  if (normalized === "cancelado" || normalized === "access_denied") {
    return {
      kind: "cancelled",
      message:
        "Você cancelou a entrada com o Google. Quando quiser, toque abaixo para tentar novamente.",
    };
  }

  if (normalized === "missing_config") {
    return {
      kind: "missing_config",
      message: "Conexão com o serviço de acesso ainda não configurada neste ambiente.",
    };
  }

  if (normalized === "falha") {
    return {
      kind: "exchange_failed",
      message:
        "Não foi possível concluir seu acesso com o Google agora. Tente novamente em instantes.",
    };
  }

  return {
    kind: "unknown",
    message:
      "Não foi possível concluir seu acesso com o Google agora. Tente novamente em instantes.",
  };
}
