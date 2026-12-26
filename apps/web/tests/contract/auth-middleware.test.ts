import { describe, expect, it } from "vitest";
import { isProtectedAppPath } from "../../src/lib/supabase/auth-helpers";

describe("auth middleware route protection", () => {
  it("protects private app routes and leaves public routes open", () => {
    expect(isProtectedAppPath("/listas")).toBe(true);
    expect(isProtectedAppPath("/listas/semana")).toBe(true);
    expect(isProtectedAppPath("/mercados/s1")).toBe(true);
    expect(isProtectedAppPath("/perfil")).toBe(true);
    expect(isProtectedAppPath("/cupom")).toBe(true);
    expect(isProtectedAppPath("/admin")).toBe(true);

    expect(isProtectedAppPath("/")).toBe(false);
    expect(isProtectedAppPath("/sobre")).toBe(false);
    expect(isProtectedAppPath("/entrar")).toBe(false);
    expect(isProtectedAppPath("/produtos")).toBe(false);
    expect(isProtectedAppPath("/inflacao")).toBe(false);
    expect(isProtectedAppPath("/docs-api")).toBe(false);
  });
});
