import { describe, expect, it } from "vitest";
import {
  classifyReceiptAge,
  evaluateQuotaAvailability,
  parseNfceQrPayload,
  stripSensitivePii,
} from "../src/index";

describe("@guiadesupermercados/receipt-parser", () => {
  it("extracts 44-digit fiscal key from NFC-e QR URL", () => {
    const key = "33261212345678000195650010000001231000001234";
    expect(
      parseNfceQrPayload(`https://www.fazenda.rj.gov.br/nfce/consulta?p=${key}|2|1|1|abc`),
    ).toEqual({
      ok: true,
      fiscalKey: key,
      ufCode: "33",
    });
  });

  it("enforces 30/day QR and 3/day + 15/month AI Vision quotas", () => {
    expect(
      evaluateQuotaAvailability(
        { qrDailyCount: 30, aiDailyCount: 0, aiMonthlyCount: 0 },
        "qr_portal",
      ).allowed,
    ).toBe(false);
    expect(
      evaluateQuotaAvailability(
        { qrDailyCount: 0, aiDailyCount: 3, aiMonthlyCount: 3 },
        "ai_vision",
      ).allowed,
    ).toBe(false);
    expect(
      evaluateQuotaAvailability(
        { qrDailyCount: 0, aiDailyCount: 1, aiMonthlyCount: 15 },
        "ai_vision",
      ).allowed,
    ).toBe(false);
  });

  it("classifies receipt age rules (>12m rejected, 8d-12m no points, <=7d eligible)", () => {
    const now = new Date("2026-12-26T12:00:00Z");
    expect(classifyReceiptAge(new Date("2025-11-01T12:00:00Z"), now)).toBe("rejected_too_old");
    expect(classifyReceiptAge(new Date("2026-12-01T12:00:00Z"), now)).toBe("historical_no_points");
    expect(classifyReceiptAge(new Date("2026-12-24T12:00:00Z"), now)).toBe("eligible_for_points");
  });

  it("strips CPF and payment card digits for LGPD compliance", () => {
    const sanitized = stripSensitivePii(
      "CPF: 123.456.789-00 CARTAO 4111 **** **** 1234 CAFE 24,90",
    );
    expect(sanitized).not.toContain("123.456.789-00");
    expect(sanitized).not.toContain("4111");
  });
});
