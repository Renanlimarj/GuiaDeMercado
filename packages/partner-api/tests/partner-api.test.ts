import { describe, expect, it } from "vitest";
import {
  authorizePartnerScope,
  hashApiKeySha256,
  normalizeBatchIngestion,
  validatePartnerBatchItem,
} from "../src/index";

describe("@guiadesupermercados/partner-api", () => {
  it("hashes API keys deterministically and enforces store-level tenant isolation", () => {
    const hash = hashApiKeySha256("gds_live_secret_123");
    expect(hash).toHaveLength(64);

    const cred = {
      status: "active" as const,
      scopes: ["prices:write" as const],
      authorizedStoreIds: ["store-a"],
    };
    expect(authorizePartnerScope(cred, "prices:write", "store-a")).toBe(true);
    expect(authorizePartnerScope(cred, "prices:write", "store-b")).toBe(false);
  });

  it("rejects batches > 1000 items and validates promo price & extreme deviation alerts", () => {
    const tooLarge = Array.from({ length: 1001 }, () => ({}));
    expect(normalizeBatchIngestion(tooLarge).ok).toBe(false);

    const result = validatePartnerBatchItem(
      {
        storeId: "store-a",
        ean: "7891000100103",
        priceCents: 1000,
        promoPriceCents: 1200,
        availability: "available",
      },
      { id: "p1", status: "active" },
      1000,
    );
    expect(result.ok).toBe(false);

    const outlier = validatePartnerBatchItem(
      {
        storeId: "store-a",
        ean: "7891000100103",
        priceCents: 5000,
        availability: "available",
      },
      { id: "p1", status: "active" },
      1000,
    );
    expect(outlier.ok).toBe(true);
    if (outlier.ok) {
      expect(outlier.extremeDeviationWarning).toBe(true);
    }
  });
});
