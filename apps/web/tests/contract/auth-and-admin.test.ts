import { describe, expect, it } from "vitest";
import { isAdminAppMetadata, resolvePostAuthRedirect } from "../../src/lib/supabase/auth-helpers";

describe("Google-only auth & admin app_metadata guard", () => {
  it("grants admin only when app_metadata.role === 'admin' (ignores user_metadata)", () => {
    expect(isAdminAppMetadata({ app_metadata: { role: "admin" } })).toBe(true);
    expect(
      isAdminAppMetadata({
        app_metadata: { role: "user" },
        user_metadata: { role: "admin" },
      }),
    ).toBe(false);
    expect(isAdminAppMetadata(null)).toBe(false);
  });

  it("sanitizes post-OAuth redirect targets to safe internal paths", () => {
    expect(resolvePostAuthRedirect("/listas")).toBe("/listas");
    expect(resolvePostAuthRedirect("https://evil.example.com")).toBe("/listas");
    expect(resolvePostAuthRedirect("//evil.example.com")).toBe("/listas");
    expect(resolvePostAuthRedirect(null)).toBe("/listas");
  });
});
