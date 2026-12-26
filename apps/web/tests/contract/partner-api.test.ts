import { describe, expect, it } from "vitest";
import { POST as postBatch } from "../../src/app/api/v1/parceiros/precos/lote/route";

describe("B2B Partner API contract (/api/v1/parceiros/*)", () => {
  it("rejects unauthenticated requests with 401", async () => {
    const req = new Request("http://localhost/api/v1/parceiros/precos/lote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: [] }),
    });

    const res = await postBatch(req);
    expect(res.status).toBe(401);
  });
});
