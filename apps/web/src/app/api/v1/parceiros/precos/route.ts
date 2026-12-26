import { NextResponse } from "next/server";
import { authenticatePartnerRequest } from "@/lib/partner-auth";
import { createSupabaseServiceClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const auth = await authenticatePartnerRequest(request, "prices:read");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = createSupabaseServiceClient()!;
  const { data, error } = await supabase
    .from("price_records")
    .select(
      "id, product_id, supermarket_id, price_cents, promo_price_cents, availability, observed_at",
    )
    .eq("partner_id", auth.context.partnerId)
    .in("supermarket_id", auth.context.credential.authorizedStoreIds)
    .order("observed_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: "Erro ao consultar preços." }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [] });
}
