# App Routes & B2B Partner API Contract (`apps/web`)

**Date**: 2026-12-26

---

## 1. Rotas Web Mobile-First (App Router)

### Públicas & Autenticação (Somente Google)
- `/` — Landing page institucional (`009`, já ativa; redireciona autenticados para `/listas`).
- `/sobre` — Página institucional com `"Sobre nós"` (`009`, já ativa).
- `/entrar` — Entrada exclusiva via **Google OAuth** (`signInWithOAuth({ provider: "google" })`) + callback `/auth/callback` (zero formulário de e-mail/senha, zero SMTP).
- `/produtos` e `/produtos/[id]` — Catálogo e detalhe de produto com histórico de preços (`001`, leitura aberta; criação/edição autenticada).
- `/inflacao` — Painel de **Inflação geral** aberta em modo leitura (`007`), mais **Inflação pessoal** quando autenticado.
- `/docs-api` — Documentação pública em Português do Brasil da API de Supermercados Parceiros (`010`).

### Shell Autenticado (Barra Inferior Fixa com 4 Abas)
1. **Aba `Listas`**: `/listas` e `/listas/[id]` — Montagem por categorias, sugestões recentes, check-in assistido por GPS (`006`), compra ativa offline-resiliente com IndexedDB e leitura de cupom `/cupom` (`008`).
2. **Aba `Mercados`**: `/mercados` e `/mercados/[id]` — Busca por região/proximidade, notas 1–5 estrelas sem comentários (`005`) e comparativo de preços.
3. **Aba `Buscar`**: `/buscar` — Busca rápida de produtos (texto + leitor de câmera EAN) e busca de pessoas.
4. **Aba `Perfil`**: `/perfil` e `/perfil/[handle]` — Perfil público/privado, até 20 supermercados favoritos, seguidores, histórico de ações, extrato de pontos e tela `"Mais ativos"` (`/ranking` — `004`, sem termo em inglês na UI).

### Área Administrativa (`/admin`)
- Protegida por `app_metadata.role === "admin"`:
  - Curadoria de produtos **sem EAN** (`001`);
  - Curadoria/fusão de supermercados `Pendente de revisão` (`006`);
  - Gestão de **Parceiros Comerciais e Chaves de API** (`010`: criar, rotacionar, revogar, definir escopos/limites e consultar métricas).

---

## 2. API Pública B2B (`/api/v1/parceiros/*` — `010`)

Todas as rotas abaixo exigem `Authorization: Bearer <chave_api>`, retornam JSON em UTF-8 e **zero PII de usuários finais**:

| Método & Rota | Escopo Exigido | Comportamento |
| :--- | :--- | :--- |
| `GET /api/v1/parceiros/produtos` | `catalog:read` | Lista/busca produtos do catálogo (inclui itens sem EAN). |
| `POST /api/v1/parceiros/produtos` | `catalog:write_ean` | Cria produto **somente com EAN-8/13 válido** (retorna existente sem sobrescrever se EAN já existir; rejeita sem EAN). |
| `POST /api/v1/parceiros/precos/lote` | `prices:write` | Recebe lote de até **1.000 itens** (`storeId`, `ean`/`productId`, `priceCents`, `promoPriceCents?`, `promoStartsAt?`, `promoEndsAt?`, `availability`, `idempotencyKey?`). Processamento parcial com relatório por item e alertas de desvio extremo. |
| `GET /api/v1/parceiros/precos` | `prices:read` | Lista preços/ofertas ativos das lojas autorizadas da credencial. |
| `GET /api/v1/parceiros/lotes` | `batches:read` | Histórico de cargas e erros item a item das lojas autorizadas. |
| `GET /api/v1/parceiros/lojas/[id]/resumo` | `store_summary:read` | Média e distribuição de notas (`005`) + contagem de preços ativos da loja (estritamente agregado). |
