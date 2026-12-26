import { describe, expect, it, vi } from "vitest";
import { getViewerSessionState } from "../../src/lib/supabase/session";

describe("getViewerSessionState (Supabase SSR session boundary)", () => {
  it("returns unauthenticated with zero network calls when Supabase env vars are missing", async () => {
    const createClientSpy = vi.fn();

    const result = await getViewerSessionState({
      env: {},
      cookies: [{ name: "sb-proj-auth-token", value: "token" }],
      createClient: createClientSpy,
    });

    expect(result).toEqual({ status: "unauthenticated" });
    expect(createClientSpy).not.toHaveBeenCalled();
  });

  it("returns unauthenticated with zero network calls when no Supabase auth cookie exists", async () => {
    const createClientSpy = vi.fn();

    const result = await getViewerSessionState({
      env: {
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_123",
      },
      cookies: [{ name: "other-cookie", value: "abc" }],
      createClient: createClientSpy,
    });

    expect(result).toEqual({ status: "unauthenticated" });
    expect(createClientSpy).not.toHaveBeenCalled();
  });

  it("returns authenticated when Supabase cookie exists and getUser succeeds", async () => {
    const getUser = vi.fn().mockResolvedValue({
      data: { user: { id: "user-123" } },
      error: null,
    });

    const result = await getViewerSessionState({
      env: {
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_123",
      },
      cookies: [{ name: "sb-example-auth-token", value: "jwt" }],
      createClient: () => ({ auth: { getUser } }),
    });

    expect(getUser).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ status: "authenticated", userId: "user-123" });
  });

  it("falls back to unavailable without throwing on timeout", async () => {
    vi.useFakeTimers();

    const neverResolvingGetUser = vi.fn(
      () => new Promise<{ data: { user: null }; error: null }>(() => {}),
    );

    const pending = getViewerSessionState({
      env: {
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_123",
      },
      cookies: [{ name: "sb-example-auth-token.0", value: "jwt" }],
      createClient: () => ({ auth: { getUser: neverResolvingGetUser } }),
      timeoutMs: 1500,
    });

    await vi.advanceTimersByTimeAsync(1501);
    const result = await pending;

    expect(result).toEqual({ status: "unavailable", reason: "timeout" });
    vi.useRealTimers();
  });

  it("falls back to unavailable without throwing when getUser rejects", async () => {
    const rejectingGetUser = vi.fn().mockRejectedValue(new Error("network down"));

    const result = await getViewerSessionState({
      env: {
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "legacy_anon_key",
      },
      cookies: [{ name: "sb-example-auth-token", value: "jwt" }],
      createClient: () => ({ auth: { getUser: rejectingGetUser } }),
    });

    expect(result).toEqual({ status: "unavailable", reason: "error" });
  });
});
