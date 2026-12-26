# Phase 0 Research: Guia de Supermercados (Sistema Completo)

**Date**: 2026-12-26  
**Scope**: Consolidação arquitetural das especificações `001`–`008` e `010` sobre a fundação já entregue em `009-main-landing-page`.

---

## 1. Autenticação Exclusiva com Google & Controle de Acesso (`/admin`)

- **Decision**: Utilizar **Supabase Auth com provedor Google OAuth** exclusivo (`signInWithOAuth({ provider: "google" })`) via `@supabase/ssr` (`getUser()` no servidor, nunca `getSession()` para autorização). Papéis administrativos (`/admin`) são armazenados em `auth.users.raw_app_meta_data` (`app_metadata.role === "admin"`) e verificados em RLS e Server Actions/Route Handlers.
- **Rationale**:
  - Atende estritamente à **Constituição v1.4.0** (*Google-Only End-User Authentication / Zero SMTP*): elimina cadastro por e-mail/senha, tokens de e-mail e recuperação de senha.
  - Segue o checklist de segurança do Supabase: `user_metadata` é editável pelo usuário e jamais deve ser usado em decisões de autorização; `app_metadata` é gerenciado apenas no servidor/banco.
- **Spec Alignment Note**: As especificações `002`, `004`, `005`, `006`, `007` e `008` ainda mencionam *"e-mail verificado"* ou fluxo de e-mail/senha; na implementação e antes do `/speckit-tasks` de cada onda, todas serão tratadas estritamente como **sessão Google autenticada**.

## 2. Banco de Dados Supabase Postgres, RLS & Views Seguras

- **Decision**: Modelar todo o domínio relacional em **Supabase Postgres** com migrações versionadas em `supabase/migrations/`, **Row-Level Security (RLS)** habilitada em 100% das tabelas do schema `public`, políticas explícitas usando `TO authenticated` / `TO anon` (jamais `auth.role()`), predicado `(select auth.uid()) = user_id`, e views analíticas (`supermarket_rating_summaries`, `monthly_product_price_series`) criadas com `WITH (security_invoker = true)`.
- **Rationale**:
  - Garante isolamento rigoroso de perfis privados (`002`), check-ins privados (`006`), listas individuais (`003`), cotas LGPD de cupom (`008`) e isolamento multi-loja da API B2B (`010`).
  - Evita bypass de RLS em views (Postgres 15+ `security_invoker = true`) e mantém leitura pública anônima segura para catálogo (`001`) e inflação geral (`007`).

## 3. Leitura de Código de Barras EAN na Câmera & Busca Externa Extensível (`001`)

- **Decision**: Implementar um módulo de câmera em `apps/web` com **detecção progressiva**: usar a API nativa do navegador `BarcodeDetector` (formatos `ean_13`, `ean_8`) quando disponível no dispositivo, com fallback transparente para `@zxing/browser` (carregado sob demanda via `next/dynamic` para não pesar o bundle inicial). Liberar `MediaStreamTrack.stop()` imediatamente após leitura ou cancelamento, mantendo entrada manual em 1 toque. Definir interface pura `ExternalEanLookupAdapter` (implementação nula na v1) para plugar provedores externos futuramente sem acoplar o domínio.
- **Rationale**: Zero custo de API na v1, leitura < 3s em smartphones Android/iOS modernos e zero impacto no First Load JS das demais páginas.

## 4. Resiliência Offline no Modo "Em Compra" (`003` + `006`)

- **Decision**: Persistir a lista ativa (`Em compra`), o supermercado do check-in e os últimos preços de referência em **IndexedDB** (`idb`), registrando ações offline (concluir item, confirmar/editar preço, desfazer) em uma **fila de mutações idempotente** (`clientMutationId` UUID + timestamp real da ação). Ao reconectar, a fila sincroniza em ordem FIFO com os Route Handlers Next.js, evitando duplicação de preços ou pontos (`004`).
- **Rationale**: Supermercados frequentemente têm sinal móvel fraco nos corredores; garante 0% de perda de dados e feedback visual `< 100 ms`.

## 5. Motor Puro de Inflação Metodologia IBGE (`007`)

- **Decision**: Isolar toda a matemática do SNIPC/IPCA em `packages/inflation-engine` (100% puro, sem I/O):
  - **Elementar (Jevons)**: média geométrica mensal $P_{i,t} = (\prod p)^{1/m}$ sobre preços válidos $> 0$ no mês (fuso `America/Sao_Paulo`);
  - **Imputação**: repetição do último preço geométrico válido por até **3 meses consecutivos** ($R_{i,t} = 1{,}00$); saída da cesta após > 3 meses sem coleta;
  - **Laspeyres Modificado**: pesos iniciais proporcionais a $\text{frequência} \times \text{preço médio}$ em janela de até 12 meses, atualizados mensalmente por $w_{i,t} \propto w_{i,t-1} \cdot R_{i,t}$, com encadeamento multiplicativo $\prod(1 + \pi_k) - 1$;
  - **Crítica de Outliers (Inflação Geral)**: descarte fora de `[1/3 × mediana, 3 × mediana]` quando houver `>= 3` registros comparáveis; sinalização de amostra reduzida (`< 5` produtos ou `< 3` contribuidores).
- **Rationale**: Auditabilidade matemática total com testes unitários determinísticos (`<= 0,01 p.p.` de precisão) e reuso direto tanto para Inflação Pessoal quanto Geral.

## 6. Leitura de Cupom Fiscal QR-First + Fallback por Visão IA com Controle de Custo (`008`)

- **Decision**:
  - **Camada 1 (Custo Zero — Padrão)**: Leitor de QR Code / chave fiscal de 44 dígitos despachado para adaptadores incrementais por UF/Município (piloto RJ e SP na v1). Se o portal exigir CAPTCHA interativo humano, **nunca tentar burlar** — redirecionar imediatamente para o fallback.
  - **Camada 2 (Fallback por Visão IA — Cota Restrita)**: Upload de 1–5 fotos (<= 10 MB cada) em bucket privado do Supabase Storage com expiração automática (`<= 24 h`, exclusão imediata após confirmação/cancelamento). Extração estruturada via modelo de visão server-side com timeout de `30 s`, normalizando preço unitário/kg e descartando qualquer PII (CPF, nome, cartão — LGPD).
  - **Cotas (fuso BRT)**: 30 cupons/dia via QR Code; **3 cupons/dia e 15 cupons/mês** via Visão IA (falhas técnicas não consomem cota).
- **Rationale**: Mantém o custo variável de IA próximo de zero para a maioria dos usuários, respeita rigorosamente LGPD e limites anti-CAPTCHA.

## 7. API Comercial B2B para Supermercados Parceiros (`010`)

- **Decision**: Expor endpoints REST em `apps/web/src/app/api/v1/parceiros/` autenticados por cabeçalho `Authorization: Bearer <chave_api>`, armazenando apenas o **hash SHA-256** e prefixo visível da chave em `partner_api_credentials`. Aplicar isolamento estrito por `authorized_store_ids`, controle de taxa por plano/credencial, idempotência por `idempotencyKey` e processamento parcial em lotes de até **1.000 itens**. Gestão completa feita em `/admin`.
- **Rationale**: Permite monetização B2B sem vazar PII de clientes finais e sem misturar preços de loja com a pontuação/inflação pessoal dos consumidores.

## 8. Navegação Mobile-First & Rotas do Aplicativo

- **Decision**: Adotar navegação inferior fixa com **4 abas** (`Listas`, `Mercados`, `Buscar`, `Perfil`) conforme alinhamento de arquitetura, mais rotas dedicadas para `/listas/[id]` (compra ativa + check-in), `/cupom` (leitor QR/IA), `/inflacao`, `/ranking` (exibido na interface como *"Mais ativos"* / *"Comparativo"* sem termos em inglês) e `/admin` (curadoria de produtos sem EAN, mercados `Pendente de revisão` e parceiros B2B).
- **Rationale**: Operação confortável com uma mão em telas de `320px`–`430px`, respeitando `>= 44x44px` e zero termos em inglês.
