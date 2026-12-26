import {
  authorizePartnerScope,
  hashApiKeySha256,
  type PartnerCredentialRecord,
  type PartnerScope,
} from "@guiadesupermercados/partner-api";
import { createSupabaseServiceClient } from "@/lib/supabase/server";

export interface AuthenticatedPartnerContext {
  readonly partnerId: string;
  readonly credentialId: string;
  readonly credential: PartnerCredentialRecord;
}

export async function authenticatePartnerRequest(
  request: Request,
  requiredScope: PartnerScope,
  storeId?: string,
): Promise<
  | { readonly ok: true; readonly context: AuthenticatedPartnerContext }
  | { readonly ok: false; readonly status: 401 | 403 | 503; readonly error: string }
> {
  const header = request.headers.get("authorization");
  if (!header || !header.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "Credencial de integração ausente." };
  }

  const plainKey = header.slice("Bearer ".length).trim();
  if (!plainKey) {
    return { ok: false, status: 401, error: "Chave de API inválida." };
  }

  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return {
      ok: false,
      status: 503,
      error: "Serviço de autenticação B2B indisponível neste ambiente.",
    };
  }

  const keyHash = hashApiKeySha256(plainKey);
  const { data, error } = await supabase
    .from("partner_api_credentials")
    .select("id, partner_id, status, scopes, authorized_store_ids")
    .eq("key_hash_sha256", keyHash)
    .maybeSingle();

  if (error || !data) {
    return { ok: false, status: 401, error: "Chave de API não reconhecida." };
  }

  const credential: PartnerCredentialRecord = {
    status: data.status as PartnerCredentialRecord["status"],
    scopes: (data.scopes ?? []) as PartnerScope[],
    authorizedStoreIds: (data.authorized_store_ids ?? []) as string[],
  };

  if (!authorizePartnerScope(credential, requiredScope, storeId)) {
    return {
      ok: false,
      status: 403,
      error: "Credencial sem permissão para esta operação ou loja.",
    };
  }

  return {
    ok: true,
    context: {
      partnerId: data.partner_id as string,
      credentialId: data.id as string,
      credential,
    },
  };
}
