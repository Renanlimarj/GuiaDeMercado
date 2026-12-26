export interface CopyViolation {
  readonly field: string;
  readonly term: string;
  readonly reason: string;
}

export type CopyValidationResult =
  | { readonly valid: true }
  | { readonly valid: false; readonly violations: readonly CopyViolation[] };

/**
 * Canonical list of English/jargon terms and placeholder text forbidden in user-facing UI.
 */
export const FORBIDDEN_UI_TERMS: readonly string[] = Object.freeze([
  "lorem ipsum",
  "landing page",
  "shopping list",
  "checklist",
  "dashboard",
  "home",
  "feed",
  "deals",
  "ranking",
  "checkout",
  "status",
  "feedback",
  "login",
  "sign up",
  "signup",
  "save",
  "delete",
  "filter",
  "search",
  "loading",
  "undo",
  "check-in",
  "checkin",
]);

function escapeRegExp(term: string): string {
  return term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Detects forbidden English terms or placeholder copy in a visible UI string.
 */
export function findForbiddenUiTerms(text: string): readonly string[] {
  if (!text.trim()) {
    return [];
  }

  const matches: Array<{ index: number; term: string }> = [];
  for (const term of FORBIDDEN_UI_TERMS) {
    const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(term)}(?![\\p{L}\\p{N}])`, "iu");
    const match = pattern.exec(text);
    if (match) {
      matches.push({ index: match.index, term });
    }
  }

  return matches.sort((a, b) => a.index - b.index).map((item) => item.term);
}
