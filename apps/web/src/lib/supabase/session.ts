import { createServerClient } from "@supabase/ssr";
import type { ViewerSessionState } from "@guiadesupermercados/landing-content";

export interface CookieEntry {
  readonly name: string;
  readonly value: string;
}

export interface MinimalAuthClient {
  readonly auth: {
    readonly getUser: () => Promise<{
      readonly data: { readonly user: { readonly id: string } | null };
      readonly error: unknown;
    }>;
  };
}

export interface SessionReaderDeps {
  readonly env?: Readonly<Record<string, string | undefined>>;
  readonly cookies?: readonly CookieEntry[];
  readonly createClient?: (url: string, key: string) => MinimalAuthClient;
  readonly timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 1500;

function hasSupabaseAuthCookie(cookies: readonly CookieEntry[]): boolean {
  return cookies.some(
    (cookie) => cookie.name.startsWith("sb-") && cookie.name.includes("-auth-token"),
  );
}

async function readNextCookies(): Promise<readonly CookieEntry[]> {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  return cookieStore.getAll().map((item) => ({ name: item.name, value: item.value }));
}

function createDefaultClient(
  url: string,
  key: string,
  cookies: readonly CookieEntry[],
): MinimalAuthClient {
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookies.map((cookie) => ({ name: cookie.name, value: cookie.value }));
      },
      setAll() {
        // Read-only boundary on landing page
      },
    },
  });
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("SESSION_TIMEOUT"));
    }, timeoutMs);

    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((error: unknown) => {
        clearTimeout(timer);
        reject(error);
      });
  });
}

/**
 * Non-blocking Supabase SSR session check.
 * Performs 0 network calls when env vars or `sb-*-auth-token*` cookies are absent.
 */
export async function getViewerSessionState(
  deps: SessionReaderDeps = {},
): Promise<ViewerSessionState> {
  const env = deps.env ?? process.env;
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return { status: "unauthenticated" };
  }

  const requestCookies = deps.cookies ?? (await readNextCookies());
  if (!hasSupabaseAuthCookie(requestCookies)) {
    return { status: "unauthenticated" };
  }

  const timeoutMs = deps.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const client = deps.createClient
    ? deps.createClient(supabaseUrl, supabaseKey)
    : createDefaultClient(supabaseUrl, supabaseKey, requestCookies);

  try {
    const response = await withTimeout(client.auth.getUser(), timeoutMs);
    if (response.error || !response.data.user) {
      return { status: "unauthenticated" };
    }

    return {
      status: "authenticated",
      userId: response.data.user.id,
    };
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "SESSION_TIMEOUT") {
      return { status: "unavailable", reason: "timeout" };
    }

    return { status: "unavailable", reason: "error" };
  }
}
