import { sanitizeAuthRedirectPath } from "@guiadesupermercados/social";

export interface AuthMetadataLike {
  readonly app_metadata?: Readonly<Record<string, unknown>>;
  readonly user_metadata?: Readonly<Record<string, unknown>>;
}

const PROTECTED_PREFIXES = [
  "/listas",
  "/mercados",
  "/buscar",
  "/perfil",
  "/cupom",
  "/ranking",
  "/admin",
] as const;

export function isAdminAppMetadata(user: AuthMetadataLike | null | undefined): boolean {
  return user?.app_metadata?.role === "admin";
}

export function resolvePostAuthRedirect(nextParam: string | null): string {
  return sanitizeAuthRedirectPath(nextParam);
}

export function isProtectedAppPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
