export function parseNfceQrPayload(
  raw: string,
):
  | { readonly ok: true; readonly fiscalKey: string; readonly ufCode: string }
  | { readonly ok: false; readonly error: string } {
  const match = raw.match(/\b(\d{44})\b/);
  if (!match?.[1]) {
    return {
      ok: false,
      error: "Não foi possível localizar a chave fiscal de 44 dígitos no código QR.",
    };
  }
  const fiscalKey = match[1];
  return {
    ok: true,
    fiscalKey,
    ufCode: fiscalKey.slice(0, 2),
  };
}

export interface QuotaCounters {
  readonly qrDailyCount: number;
  readonly aiDailyCount: number;
  readonly aiMonthlyCount: number;
}

export function evaluateQuotaAvailability(
  counters: QuotaCounters,
  method: "qr_portal" | "ai_vision",
): { readonly allowed: boolean; readonly reason?: string } {
  if (method === "qr_portal") {
    if (counters.qrDailyCount >= 30) {
      return { allowed: false, reason: "Limite diário de 30 cupons via código QR atingido." };
    }
    return { allowed: true };
  }

  if (counters.aiDailyCount >= 3) {
    return { allowed: false, reason: "Limite diário de 3 leituras por foto atingido." };
  }
  if (counters.aiMonthlyCount >= 15) {
    return { allowed: false, reason: "Limite mensal de 15 leituras por foto atingido." };
  }
  return { allowed: true };
}

export type ReceiptAgeClassification =
  "eligible_for_points" | "historical_no_points" | "rejected_too_old";

export function classifyReceiptAge(purchasedAt: Date, now: Date): ReceiptAgeClassification {
  const diffDays = (now.getTime() - purchasedAt.getTime()) / (1000 * 60 * 60 * 24);
  if (diffDays > 365) return "rejected_too_old";
  if (diffDays > 7) return "historical_no_points";
  return "eligible_for_points";
}

export function stripSensitivePii(rawText: string): string {
  return rawText
    .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "[REMOVIDO]")
    .replace(/\b\d{4}[\s-]+(?:[\d*]{4}[\s-]+){2}\d{4}\b/g, "[REMOVIDO]");
}
