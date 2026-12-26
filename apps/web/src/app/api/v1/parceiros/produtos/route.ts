import { NextResponse } from "next/server";
import { validateProductInput, type ProductInput } from "@guiadesupermercados/catalog";
import { authenticatePartnerRequest } from "@/lib/partner-auth";
import { createSupabaseServiceClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const auth = await authenticatePartnerRequest(request, "catalog:read");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = createSupabaseServiceClient();
  const { data, error } = await supabase!
    .from("products")
    .select(
      "id, ean, is_non_ean, default_price_basis, name, category, net_quantity, unit, brand, status",
    )
    .eq("status", "active")
    .limit(100);

  if (error) {
    return NextResponse.json({ error: "Erro ao consultar catálogo." }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await authenticatePartnerRequest(request, "catalog:write_ean");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json().catch(() => null)) as Partial<ProductInput> | null;
  if (!body || body.isNonEan) {
    return NextResponse.json(
      { error: "Parceiros podem cadastrar somente produtos com código de barras (EAN)." },
      { status: 400 },
    );
  }

  const validation = validateProductInput(
    {
      ean: body.ean ?? "",
      isNonEan: false,
      name: body.name ?? "",
      category: body.category ?? "Outros",
      netQuantity: body.netQuantity ?? 0,
      unit: body.unit ?? "un",
      ...(body.brand ? { brand: body.brand } : {}),
    },
    "user",
  );

  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const supabase = createSupabaseServiceClient()!;
  const { data: existing } = await supabase
    .from("products")
    .select("id, ean, name")
    .eq("ean", body.ean!)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ product: existing, created: false }, { status: 200 });
  }

  const { data: inserted, error } = await supabase
    .from("products")
    .insert({
      ean: body.ean!,
      is_non_ean: false,
      name: body.name!.trim(),
      normalized_name: body.name!.trim().toLowerCase(),
      category: body.category ?? "Outros",
      net_quantity: body.netQuantity!,
      unit: body.unit!,
      brand: body.brand ?? null,
    })
    .select("id, ean, name")
    .single();

  if (error) {
    return NextResponse.json({ error: "Não foi possível cadastrar o produto." }, { status: 500 });
  }

  return NextResponse.json({ product: inserted, created: true }, { status: 201 });
}
