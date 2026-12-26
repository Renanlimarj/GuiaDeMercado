import { NextResponse } from "next/server";
import { authenticatePartnerRequest } from "@/lib/partner-auth";
import { createSupabaseServiceClient } from "@/lib/supabase/server";

export async function GET(request: Request, context: { readonly params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const auth = await authenticatePartnerRequest(request, "store_summary:read", id);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = createSupabaseServiceClient()!;
  const { data } = await supabase
    .from("supermarket_rating_summaries")
    .select("supermarket_id, avg_rating, total_count, count_1, count_2, count_3, count_4, count_5")
    .eq("supermarket_id", id)
    .maybeSingle();

  return NextResponse.json({
    supermarketId: id,
    ratings: data ?? {
      supermarket_id: id,
      avg_rating: null,
      total_count: 0,
      count_1: 0,
      count_2: 0,
      count_3: 0,
      count_4: 0,
      count_5: 0,
    },
  });
}
