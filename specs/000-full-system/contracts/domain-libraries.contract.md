# Pure Domain Libraries Contract (`packages/*`)

**Date**: 2026-12-26  
**Rule**: Todas as bibliotecas abaixo são 100% puras, imutáveis e independentes de Next.js, React, DOM ou Supabase (Constituição Princípios I & III).

---

## 1. Já Entregues (`009-main-landing-page`)
- `@guiadesupermercados/design-tokens`: Paleta Light Mode, tipografia, `44px`, `formatPriceBRL`, `findForbiddenUiTerms`.
- `@guiadesupermercados/landing-content`: Conteúdo institucional, `ABOUT_US_CONTENT`, `resolveLandingRouteDecision`, `resolveLandingActions`, `validateLandingContent`.

## 2. Onda 1 — Núcleo de Uso Diário
- **`@guiadesupermercados/catalog` (`001`)**:
  - `validateEan(raw: string)` → normaliza zeros à esquerda, valida dígitos verificadores GS1 (`EAN-8`/`EAN-13`), rejeita prefixo `2` (balança interna);
  - `validateProductInput(input, actorRole)` → valida nome (2–150), 13 categorias, unidade (`g`, `kg`, `ml`, `L`, `un`), quantidade líquida e bloqueia itens sem EAN para não-administradores;
  - `ExternalEanLookupAdapter` (interface pura + `NullExternalEanLookupAdapter` para v1).
- **`@guiadesupermercados/social` (`002` + `006`)**:
  - `validateProfileInput`, `validateHandle` (`@handle` 3–30 `[a-z0-9._]`);
  - `deriveMacroRegionFromUf(uf)` → mapeia UF para `Norte`, `Nordeste`, `Centro-Oeste`, `Sudeste`, `Sul`;
  - `rankNearbySupermarkets(coords, supermarkets)` → Haversine `<= 2 km` + destaque único `<= 150 m` (quando precisão GPS `<= 300 m`);
  - `canViewPrivateProfileSection(viewerId, targetProfile, followStatus)`.
- **`@guiadesupermercados/shopping-list` (`003`)**:
  - `groupItemsByCategory(items)`, `computeListTotals(items)`, `resolvePricePromptState(lastCommunityPrice, lastUserPrice)`;
  - `applyOfflineMutation(localState, mutation)` → transições puras de concluir/desfazer/editar preço/trocar supermercado com `clientMutationId`.

## 3. Onda 2 — Engajamento & Inteligência
- **`@guiadesupermercados/ratings` (`005`)**:
  - `validateRatingInput(rating)` (`1..5` inteiro), `canUserRateSupermarket(checkins)`, `aggregateRatings(ratings)` (média com 1 casa decimal apenas quando `total > 0`).
- **`@guiadesupermercados/points` (`004`)**:
  - `evaluatePricePoints(input)` → `+10` primeiro preço, `+5` atualização/confirmação, `0` se cooldown `24h` ativo, teto `100 pts/dia` BRT atingido ou `Item Avulso`/sem preço;
  - `computeRankingOrder(entries)` → desempate por maior quantidade de registros pontuados e menor timestamp de alcance;
  - `filterRankingByVisibility(entries, viewerId, approvedFollowingIds, scope)`.
- **`@guiadesupermercados/inflation-engine` (`007`)**:
  - `computeJevonsMonthlyPrice(prices)` (média geométrica), `applyCarryForwardImputation(series, maxMonths = 3)`, `filterGeneralOutliers(prices)` (`[1/3 × mediana, 3 × mediana]` quando `n >= 3`), `computeModifiedLaspeyresIndex(basket, month)`, `chainMonthlyRates(rates)` (encadeamento multiplicativo), `evaluateSampleSufficiency(productCount, contributorCount)` (`< 5` produtos ou `< 3` contribuidores → `"Amostra reduzida"`).
- **`@guiadesupermercados/receipt-parser` (`008`)**:
  - `parseNfceQrPayload(raw)` → extrai chave fiscal de 44 dígitos e UF/portal;
  - `evaluateQuotaAvailability(quota, method, nowBrt)` (30/dia QR; 3/dia e 15/mês Visão IA);
  - `classifyReceiptAge(purchasedAt, nowBrt)` (`> 12 meses` rejeitado; `8d–12m` 0 pontos e não sobrescreve preço atual; `<= 7d` elegível);
  - `stripSensitivePii(rawText)` (descarta CPF, nome e cartão — LGPD).

## 4. Onda 3 — API Comercial B2B
- **`@guiadesupermercados/partner-api` (`010`)**:
  - `hashApiKeySha256(plainKey)`, `authorizePartnerScope(credential, scope, storeId)`;
  - `validatePartnerBatchItem(item, catalogProduct, medianPrice)` → valida preço `> 0`, promo `< normal`, vigência ativa e emite alerta de desvio extremo `[1/3, 3x]`;
  - `normalizeBatchIngestion(items)` (limite rígido `<= 1.000` itens, processamento parcial).
