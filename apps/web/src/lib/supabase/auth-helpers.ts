export interface AuthMetadataLike {
  readonly app_metadata?: Readonly<Record<string, unknown>>;
  readonly user_metadata?: Readonly<Record<string, unknown>>;
}

export function isAdminAppMetadata(user: AuthMetadataLike | null | undefined): boolean {
  return user?.app_metadata?.role === "admin";
}

export function resolvePostAuthRedirect(nextParam: string | null): string {
  if (!nextParam || !nextParam.startsWith("/") || nextParam.startsWith("//")) {
    return "/listas";
  }
  return nextParam;
}
