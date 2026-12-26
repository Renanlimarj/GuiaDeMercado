import { NextResponse } from "next/server";
import { parseNfceQrPayload } from "@guiadesupermercados/receipt-parser";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { payload?: string } | null;
  const parsed = parseNfceQrPayload(body?.payload ?? "");

  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  // Pilot adapters: RJ (33) and SP (35) supported incrementally without bypassing CAPTCHAs
  const supportedPilotUfs = new Set(["33", "35"]);
  if (!supportedPilotUfs.has(parsed.ufCode)) {
    return NextResponse.json(
      {
        fallbackRequired: true,
        reason: "Estado ainda não suportado na consulta direta. Utilize o envio por foto.",
      },
      { status: 422 },
    );
  }

  return NextResponse.json({
    fiscalKey: parsed.fiscalKey,
    ufCode: parsed.ufCode,
    extractionMethod: "qr_portal",
    items: [],
  });
}
