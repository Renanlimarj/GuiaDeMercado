import { NextResponse } from "next/server";
import { authenticatePartnerRequest } from "@/lib/partner-auth";
import { createSupabaseServiceClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const auth = await authenticatePartnerRequest(request, "batches:read");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = createSupabaseServiceClient()!;
  const { data, error } = await supabase
    .from("price_ingestion_batches")
    .select(
      "id, idempotency_key, total_received, accepted_count, rejected_count, item_errors, processed_at",
    )
    .eq("partner_id", auth.context.partnerId)
    .order("processed_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: "Erro ao consultar histórico de lotes." }, { status: 500 });
  }

  return NextResponse.json({ batches: data ?? [] });
}
