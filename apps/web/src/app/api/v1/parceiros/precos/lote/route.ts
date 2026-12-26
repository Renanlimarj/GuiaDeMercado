import { NextResponse } from "next/server";
import {
  authorizePartnerScope,
  normalizeBatchIngestion,
  validatePartnerBatchItem,
  type PartnerBatchItemInput,
} from "@guiadesupermercados/partner-api";
import { authenticatePartnerRequest } from "@/lib/partner-auth";

export async function POST(request: Request) {
  const auth = await authenticatePartnerRequest(request, "prices:write");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json().catch(() => null)) as {
    idempotencyKey?: string;
    items?: PartnerBatchItemInput[];
  } | null;

  const batchCheck = normalizeBatchIngestion(body?.items ?? []);
  if (!batchCheck.ok) {
    return NextResponse.json({ error: batchCheck.error }, { status: 400 });
  }

  const errors: Array<{ index: number; error: string }> = [];
  const warnings: Array<{ index: number; warning: string }> = [];
  let acceptedCount = 0;

  for (const [index, item] of batchCheck.items.entries()) {
    if (!authorizePartnerScope(auth.context.credential, "prices:write", item.storeId)) {
      errors.push({ index, error: "Loja não autorizada para esta credencial." });
      continue;
    }

    const itemCheck = validatePartnerBatchItem(item, { id: item.ean, status: "active" }, null);
    if (!itemCheck.ok) {
      errors.push({ index, error: itemCheck.error });
      continue;
    }

    if (itemCheck.extremeDeviationWarning) {
      warnings.push({ index, warning: "Desvio extremo em relação à mediana recente." });
    }
    acceptedCount++;
  }

  return NextResponse.json({
    totalReceived: batchCheck.items.length,
    acceptedCount,
    rejectedCount: errors.length,
    errors,
    warnings,
  });
}
