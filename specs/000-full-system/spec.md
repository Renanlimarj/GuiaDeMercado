# Master System Specification Index: Guia de Supermercados (Sistema Completo)

**Feature Branch**: `000-full-system`  
**Status**: Active Planning (Wave 0 / `009-main-landing-page` already implemented)

## Scope

Este documento consolida o planejamento arquitetural integrado de todo o sistema **Guia de Supermercados**, conectando as 10 especificações funcionais sob a **Constituição v1.4.0** e o **Manual de Design System (`docs/design-system.md`)**:

1. **Base já entregue (`009-main-landing-page`)**: Monorepo npm workspaces (`packages/design-tokens`, `packages/landing-content`, `apps/web`), Modo Claro exclusivo, `Plus Jakarta Sans`, sessão Supabase SSR não bloqueante e landing page institucional.
2. **Onda 1 — Núcleo de Uso Diário**:
   - `002-user-social-profile` (adaptado para **autenticação exclusiva com Google / zero SMTP**, perfis público/privado, seguidores, supermercados favoritos e histórico de ações);
   - `006-supermarket-checkin-gps` (supermercados com UF/Cidade/Bairro, check-in privado auxiliado por GPS `<= 2 km` / destaque `<= 150 m`, cadastro comunitário `Pendente de revisão`);
   - `001-product-registration` (produtos com EAN-8/13, leitura por câmera, fallback de consulta externa + cadastro manual, itens sem EAN exclusivos do `/admin`);
   - `003-shopping-list` (lista por categorias, sugestões de compras recentes, toque amigável para concluir informando apenas preço do item ou por kg, resiliência offline com IndexedDB).
3. **Onda 2 — Engajamento, Qualidade & Inteligência de Preços**:
   - `005-supermarket-rating` (avaliação 1–5 estrelas, zero comentários, check-in obrigatório);
   - `004-points-ranking` (+10 primeiro preço / +5 atualização ou confirmação, cooldown 24h, teto 100 pts/dia, ranking por período/escopo/mercado, respeito a perfis privados);
   - `007-inflation-tracker` (inflação pessoal e geral pelo método do IBGE: Jevons + Laspeyres Modificado + encadeamento multiplicativo, filtros UF/Macrorregião/Cidade/Bairro/Supermercado, histórico por produto);
   - `008-receipt-ai-scanner` (leitura de cupom fiscal priorizando QR Code NFC-e piloto RJ/SP + fallback por Visão IA com cotas separadas de 3/dia e 15/mês e descarte de PII/LGPD).
4. **Onda 3 — Monetização B2B & Operação**:
   - `010-supermarket-partner-api` (API pública autenticada por chave de API por loja gerenciada em `/admin`, envio em lote de até 1.000 itens com preços/promoções/disponibilidade, zero PII de clientes).
