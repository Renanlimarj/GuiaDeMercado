export type ProfileVisibility = "public" | "private";
export type FollowStatus = "approved" | "pending" | "none";

const HANDLE_REGEX = /^[a-z0-9](?:[a-z0-9]|\.(?=[a-z0-9])|_(?=[a-z0-9])){1,28}[a-z0-9]$/;

export function validateHandle(
  raw: string,
):
  | { readonly ok: true; readonly normalized: string }
  | { readonly ok: false; readonly error: string } {
  const normalized = raw.trim().replace(/^@+/, "").toLowerCase();
  if (!HANDLE_REGEX.test(normalized)) {
    return {
      ok: false,
      error:
        "O identificador deve ter entre 3 e 30 caracteres (letras, números, ponto ou sublinhado).",
    };
  }
  return { ok: true, normalized };
}

export interface ProfileInput {
  readonly displayName: string;
  readonly handle: string;
  readonly bio?: string;
  readonly locality?: string;
  readonly visibility?: ProfileVisibility;
}

export function validateProfileInput(
  input: ProfileInput,
): { readonly ok: true } | { readonly ok: false; readonly error: string } {
  const name = input.displayName.trim();
  if (name.length < 2 || name.length > 80) {
    return { ok: false, error: "O nome de exibição deve ter entre 2 e 80 caracteres." };
  }
  const handleCheck = validateHandle(input.handle);
  if (!handleCheck.ok) {
    return handleCheck;
  }
  if (input.bio && input.bio.length > 160) {
    return { ok: false, error: "A descrição curta deve ter no máximo 160 caracteres." };
  }
  if (input.locality && input.locality.length > 80) {
    return { ok: false, error: "A cidade ou bairro deve ter no máximo 80 caracteres." };
  }
  return { ok: true };
}

export function canViewPrivateProfileSection(
  viewerId: string | null,
  ownerId: string,
  visibility: ProfileVisibility,
  followStatus: FollowStatus,
): boolean {
  if (visibility === "public") return true;
  if (!viewerId) return false;
  if (viewerId === ownerId) return true;
  return followStatus === "approved";
}
