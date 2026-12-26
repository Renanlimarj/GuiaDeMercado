import { NextResponse } from "next/server";
import { evaluateQuotaAvailability, stripSensitivePii } from "@guiadesupermercados/receipt-parser";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    rawTextSample?: string;
    quotas?: { qrDailyCount: number; aiDailyCount: number; aiMonthlyCount: number };
  } | null;

  const quotaCheck = evaluateQuotaAvailability(
    body?.quotas ?? { qrDailyCount: 0, aiDailyCount: 0, aiMonthlyCount: 0 },
    "ai_vision",
  );

  if (!quotaCheck.allowed) {
    return NextResponse.json({ error: quotaCheck.reason }, { status: 429 });
  }

  const sanitizedPreview = stripSensitivePii(body?.rawTextSample ?? "");

  return NextResponse.json({
    extractionMethod: "ai_vision",
    sanitizedPreview,
    items: [],
  });
}
