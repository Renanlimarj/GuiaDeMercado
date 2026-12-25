# Feature Specification: Página Inicial Institucional (Apresentação do Guia de Supermercados)

**Feature Branch**: `009-main-landing-page`

**Created**: 2026-12-25

**Status**: Draft

**Input**: User description: "Gere a landing page principal do sistema descrevendo o que é o sistema, para que serve e adicione imagens do sistema para torná-la atraente. Adicione uma sessão sobre nós que no futuro irei escrever sobre como surgiu o projeto."

## Clarifications

### Session 2026-12-25

- Q: Qual deve ser o nome oficial exibido na marca da página inicial (cabeçalho, títulos, rodapé e seção "Sobre nós"): Guia de Mercado ou Guia de Supermercados? → A: **Guia de Supermercados**.
- Q: Quando um usuário que já está com a conta conectada (autenticado) acessar o endereço principal do aplicativo (`/`), o que deve acontecer? → A: Redirecionar automaticamente usuários já autenticados para **Minhas listas**, mantendo a página institucional e a seção "Sobre nós" acessíveis por um link dedicado (exibindo **"Ir para minhas listas"** quando visitada diretamente por um usuário autenticado).
- Q: A página inicial pública deve exibir apenas conteúdo editorial e imagens ilustrativas das telas na v1, ou deve exibir também um bloco com dados reais ao vivo (como o índice atual da Inflação Geral da plataforma)? → A: Puramente editorial e estática na v1: apresenta o sistema com imagens ilustrativas realistas das telas e links diretos para consultar produtos e a inflação geral em modo leitura, sem consultas de dados ao vivo na própria página inicial.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Compreender o que é o Guia de Supermercados, para que serve e iniciar o uso (Priority: P1)

Como visitante conhecendo o Guia de Supermercados pela primeira vez em um celular ou computador, quero acessar a página principal do sistema e entender rapidamente o que ele é, para que serve e quais problemas resolve no meu dia a dia de supermercado, com botões claros para criar minha conta, entrar ou explorar informações abertas.

**Why this priority**: É a porta de entrada pública do produto. Se o visitante não compreender em poucos segundos a proposta de valor e não encontrar ações claras para começar a usar, o restante do aplicativo não é descoberto.

**Independent Test**: Pode ser testada integralmente abrindo a página principal sem autenticação em viewport móvel (320px a 375px) e em tela larga, verificando a clareza da proposta de valor acima da dobra, a explicação objetiva das principais funcionalidades, a navegação para "Criar conta", "Entrar" e consultas públicas em modo leitura, e a adaptação dos botões quando o usuário já está autenticado.

**Acceptance Scenarios**:

1. **Given** que um visitante não autenticado acessa o endereço principal do Guia de Supermercados em um smartphone (a partir de 320px de largura), **When** a página termina de carregar, **Then** visualiza imediatamente acima da dobra a identidade da marca, a proposta de valor principal (*"Sua lista de compras com o preço real antes de sair de casa."*), uma descrição direta do que é o sistema e ações claras de entrada (**"Criar conta"** e **"Entrar"**), sem rolagem horizontal.
2. **Given** que o visitante rola a página para saber para que serve o sistema, **When** lê a seção de apresentação e benefícios ("Como funciona" / "Para que serve"), **Then** encontra explicações curtas e sem jargões sobre os principais recursos reais do aplicativo: montar listas de compras por categoria com sugestões de compras anteriores, consultar e registrar preços reais nos supermercados próximos, escanear o cupom fiscal pelo código QR ou foto, acompanhar sua inflação pessoal comparada à inflação geral (método do IBGE) e avaliar supermercados de 1 a 5 estrelas com a comunidade.
3. **Given** que o visitante deseja conhecer o sistema antes de criar conta, **When** aciona um dos atalhos secundários públicos disponíveis na página (como **"Explorar produtos"** ou **"Ver inflação geral"**), **Then** é direcionado diretamente às áreas públicas em modo leitura definidas em `002-user-social-profile` e `007-inflation-tracker`.
4. **Given** que um usuário já autenticado acessa o endereço principal (`/`), **When** sua sessão é identificada, **Then** o sistema redireciona automaticamente para **Minhas listas** (`003-shopping-list`) sem exibir a página institucional novamente; caso esse usuário acesse a página institucional pelo link dedicado (por exemplo, para ler "Sobre nós"), os botões exibem **"Ir para minhas listas"** em destaque.

---

### User Story 2 - Explorar imagens atraentes e realistas do sistema (Priority: P1)

Como visitante avaliando se vale a pena usar o Guia de Supermercados, quero visualizar imagens atraentes, nítidas e fiéis das principais telas do aplicativo em funcionamento, para enxergar concretamente como a interface é simples, organizada e útil antes mesmo de me cadastrar.

**Why this priority**: Mostrar visualmente o produto (em vez de apenas texto) é um requisito explícito do pedido e o principal fator de atratividade e confiança para convencer novos usuários a experimentar o aplicativo.

**Independent Test**: Pode ser testada inspecionando a galeria/vitrine de imagens da página principal em telas móveis e desktop, verificando que todas as imagens exibem telas coerentes com a identidade visual do sistema (Modo Claro, 100% em português, preços formatados em `R$ 0,00`), carregam sem distorção nem deslocamento de layout, possuem legendas e descrições acessíveis e degradam com elegância em caso de falha de carregamento.

**Acceptance Scenarios**:

1. **Given** que o visitante acessa a página principal em um smartphone ou computador, **When** visualiza o destaque inicial e a seção de vitrine de telas ("Conheça o aplicativo por dentro"), **Then** vê imagens atraentes e legíveis ilustrando pelo menos quatro momentos-chave do sistema:
   - Montagem e uso da **Lista de compras por categorias** com preços reais;
   - **Leitura de código de barras e cupom fiscal**;
   - **Painel de inflação pessoal e histórico de preços por produto**;
   - **Avaliação e comparativo de supermercados** (1 a 5 estrelas e localização próxima).
2. **Given** que o visitante está em uma tela móvel estreita (320px a 375px), **When** navega pelas imagens do sistema, **Then** cada imagem se ajusta proporcionalmente à largura disponível com navegação ergonômica por toque (controles com área mínima de 44×44px quando presentes), mantendo textos internos legíveis e sem provocar rolagem horizontal indesejada na página.
3. **Given** que o visitante acessa a página em conexão móvel lenta ou com falha momentânea em uma imagem, **When** a página carrega, **Then** o espaço visual de cada imagem já está reservado (evitando saltos de layout) e, em caso de falha no carregamento de uma imagem, é exibido um bloco substituto organizado com legenda explicativa daquela tela.
4. **Given** que um visitante utiliza leitor de tela ou navegação por teclado, **When** percorre as imagens do sistema, **Then** cada imagem possui descrição alternativa significativa em Português do Brasil explicando o que aquela tela demonstra.

---

### User Story 3 - Conhecer a seção "Sobre nós" preparada para a história do projeto (Priority: P2)

Como visitante curioso sobre quem criou o Guia de Supermercados (e como proprietário do projeto que escreverá a história completa no futuro), quero encontrar na página principal uma seção dedicada **"Sobre nós"** com apresentação coerente e pronta para receber futuramente o relato detalhado de como surgiu o projeto, sem aparência de página inacabada.

**Why this priority**: Atende diretamente à solicitação explícita de reservar e estruturar a seção "Sobre nós" para a história futura do projeto, reforçando transparência e proximidade com a estética "Mercado de Bairro".

**Independent Test**: Pode ser testada navegando até a seção "Sobre nós" pelo menu superior, pelo rodapé ou por rolagem, verificando que o título, a introdução sobre o propósito do projeto e o espaço reservado para a história completa estão bem diagramados, 100% em português, sem textos genéricos ("Lorem ipsum") e com conteúdo editorial facilmente substituível no futuro.

**Acceptance Scenarios**:

1. **Given** que o visitante está em qualquer ponto da página principal, **When** toca no link **"Sobre nós"** na navegação superior ou no rodapé (ou rola até a seção), **Then** a página leva suavemente até a seção **"Sobre nós"** com título claro e leitura confortável em telas móveis e desktop.
2. **Given** que o autor ainda não redigiu o texto definitivo sobre como o projeto surgiu, **When** o visitante lê a seção **"Sobre nós"**, **Then** visualiza uma apresentação breve, verdadeira e bem acabada sobre o propósito do Guia de Supermercados (ajudar pessoas a planejar compras e acompanhar preços reais com transparência), acompanhada de um bloco editorial dedicado — estruturado de forma isolada para atualização futura simples — indicando que a história completa de origem do projeto será compartilhada em breve (sem nunca exibir "Lorem ipsum", marcações técnicas ou espaços quebrados).

---

### User Story 4 - Navegar pela página principal seguindo a identidade visual e acessibilidade (Priority: P2)

Como visitante em qualquer dispositivo, quero navegar com facilidade entre as seções da página principal e o rodapé dentro de uma experiência leve, 100% em Português do Brasil, em Modo Claro e com excelente legibilidade, para ter uma primeira impressão coerente com o restante do aplicativo.

**Why this priority**: Garante que a página pública já estabeleça o padrão de marca, voz, acessibilidade e desempenho definido na Constituição do projeto.

**Independent Test**: Pode ser testada auditando todos os textos visíveis (confirmando 0 termos em inglês), validando exclusivamente Modo Claro, conferindo alvos de toque >= 44×44px, navegação completa por teclado, contraste WCAG 2.1 AA e adaptação progressiva de 320px até desktop.

**Acceptance Scenarios**:

1. **Given** que o visitante navega pela página principal, **When** observa o cabeçalho, os botões, os títulos, as legendas das imagens e o rodapé, **Then** 100% dos textos visíveis estão em Português do Brasil natural (sem nenhum termo em inglês como "Landing Page", "Login", "Sign up", "Dashboard", "Check-in", "Ranking" ou "Feed").
2. **Given** que o visitante acessa a página em um dispositivo configurado com preferência de tema escuro no sistema operacional, **When** a página é renderizada, **Then** permanece estritamente em **Modo Claro** utilizando a paleta acolhedora da marca, mantendo contraste legível sob luz do dia.
3. **Given** que o visitante navega apenas pelo teclado ou por toque em tela de 320px, **When** percorre todos os links de âncora ("Como funciona", "Telas do aplicativo", "Sobre nós") e botões de ação, **Then** todos os controles possuem foco visível, área de toque mínima de 44×44px e resposta visual imediata.

---

### Edge Cases

- **Acesso em telas muito estreitas (320px) ou muito largas (desktop widescreen)**: Em telas de 320px, botões e cartões empilham verticalmente sem cortes de texto nem barra de rolagem horizontal; em telas largas, o conteúdo permanece centralizado em largura confortável de leitura com aprimoramento progressivo em colunas.
- **Conexão móvel lenta ou bloqueio de imagens**: A abertura principal (texto de valor e botões de ação) deve permanecer imediatamente legível e clicável mesmo antes do carregamento completo das imagens secundárias da vitrine; nenhuma imagem pode provocar deslocamento brusco do texto ao carregar.
- **Falha ao verificar sessão de usuário autenticado**: Se ocorrer erro momentâneo ao verificar se o visitante já possui sessão ativa, a página principal continua carregando normalmente no modo visitante padrão ("Criar conta" e "Entrar") sem exibir tela de erro bloqueante.
- **Preferência de redução de movimento do dispositivo**: Caso o usuário tenha ativado a opção de reduzir animações no sistema operacional, a rolagem para âncoras (como "Sobre nós") e eventuais transições de carrossel de imagens devem ocorrer sem animações excessivas.
- **Conteúdo futuro da seção "Sobre nós" com texto mais longo**: O layout da seção "Sobre nós" deve acomodar naturalmente desde um parágrafo curto até múltiplos parágrafos (com ou sem imagem ilustrativa do criador/origem) quando o autor escrever a história completa no futuro, sem quebrar o espaçamento ou a legibilidade.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST disponibilizar uma **página principal pública** acessível sem necessidade de autenticação, apresentando de forma clara e imediata o que é o **Guia de Supermercados** e para que serve, com a proposta de valor principal (*"Sua lista de compras com o preço real antes de sair de casa."*) em destaque acima da dobra.
- **FR-002**: A página principal MUST apresentar seções estruturadas cobrindo:
  - **Cabeçalho de navegação**: marca do Guia de Supermercados, atalhos internos para seções da página (**"Como funciona"**, **"Telas do aplicativo"** e **"Sobre nós"**) e ações de acesso (**"Entrar"** e **"Criar conta"** para visitantes, ou **"Ir para minhas listas"** para usuários já autenticados);
  - **Abertura principal**: título de impacto, resumo direto do sistema, imagem principal atraente do aplicativo em uso e ações primárias claras com formato *verbo + objeto*;
  - **Para que serve / Como funciona**: apresentação objetiva dos recursos reais do aplicativo (lista de compras por categorias com sugestões de compras anteriores, preços reais nos supermercados próximos, leitura de cupom fiscal por código QR ou foto, inflação pessoal e geral pelo método do IBGE, e avaliação simples de supermercados de 1 a 5 estrelas);
  - **Vitrine visual do sistema ("Telas do aplicativo")**: conjunto de **pelo menos 4 imagens atraentes e realistas** ilustrando os principais fluxos do aplicativo (lista de compras, leitura de código de barras/cupom fiscal, inflação pessoal/histórico de preços e supermercados/avaliações), acompanhadas de título curto, descrição objetiva e texto alternativo acessível;
  - **Seção "Sobre nós"**: seção dedicada à história de origem do projeto, exibindo na v1 uma introdução acolhedora e publicável sobre a missão do Guia de Supermercados e um bloco editorial estruturado de forma isolada e de fácil manutenção para que o autor redija futuramente como o projeto surgiu (proibido exibir "Lorem ipsum" ou marcadores técnicos);
  - **Chamada final e rodapé**: convite final claro para criar conta ou explorar o catálogo/inflação geral em modo leitura, além de rodapé com resumo da marca e links de navegação.
- **FR-003**: A página principal MUST oferecer acesso direto às ações reais do sistema: **"Criar conta"** e **"Entrar"** (`002-user-social-profile`), além de atalhos secundários para consulta aberta em modo leitura do catálogo de produtos (`001-product-registration`) e da inflação geral (`007-inflation-tracker`); quando um usuário já autenticado acessar o endereço raiz (`/`), o sistema MUST redirecioná-lo automaticamente para **Minhas listas** (`003-shopping-list`), mantendo a página institucional e "Sobre nós" acessíveis por um link dedicado (com botão principal **"Ir para minhas listas"** quando aberta por usuário autenticado).
- **FR-004**: Todas as imagens do sistema exibidas na página principal MUST refletir fielmente a identidade visual oficial (estética "Mercado de Bairro", Modo Claro, textos 100% em Português do Brasil e exemplos de preços formatados em `R$ 0,00`), possuir proporções preservadas sem cortes ilegíveis, reservar espaço prévio para evitar saltos de layout, incluir texto alternativo descritivo e apresentar fallback visual legível caso alguma imagem não carregue.
- **FR-005**: A página principal MUST obedecer estritamente às diretrizes de **UI, Design System & UX Writing** da Constituição (`docs/design-system.md`):
  - Design **mobile-first** (a partir de 320px de largura sem rolagem horizontal, com aprimoramento progressivo para tablet e desktop);
  - **Apenas Modo Claro** (sem modo escuro nem alternador de tema);
  - **Zero termos em inglês** em toda a interface visível ao usuário (100% Português do Brasil natural, com verbos claros nos botões);
  - Tipografia **Plus Jakarta Sans**, aplicando numerais tabulares em todos os valores monetários exibidos nas prévias ou exemplos;
  - Alvos de toque mínimos de **44×44px** em todos os links, botões e controles de navegação, geometria com arredondamento leve, navegação completa por teclado, respeito à preferência de redução de movimento e conformidade WCAG 2.1 nível AA.
- **FR-006**: A página principal MUST permanecer completamente utilizável e legível mesmo caso a verificação de sessão autenticada esteja indisponível ou lenta, exibindo o estado padrão de visitante sem bloquear a visualização do conteúdo.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Pelo menos 90% dos novos visitantes que acessam a página principal em um smartphone (320px a 375px) conseguem explicar corretamente o que o Guia de Supermercados faz e localizar o botão de criar conta ou explorar o aplicativo em menos de 15 segundos.
- **SC-002**: A página principal completa seu carregamento principal visível acima da dobra em até **2,5 segundos** em dispositivos móveis intermediários sob rede móvel típica, sem deslocamentos inesperados de layout durante o carregamento das imagens e com feedback visual imediato (< 100 ms) em todos os links e botões.
- **SC-003**: 100% dos textos visíveis na página (incluindo navegação, títulos, botões, legendas, textos dentro das imagens do sistema e seção "Sobre nós") estão em Português do Brasil sem nenhum termo em inglês e sem nenhum texto genérico de preenchimento ("Lorem ipsum").
- **SC-004**: 100% das imagens do sistema carregam com proporção íntegra, texto alternativo acessível e zero rolagem horizontal em larguras de tela de 320px até desktop, degradando de forma legível quando offline ou com falha de imagem.
- **SC-005**: A página atinge 100% de conformidade com os critérios de acessibilidade WCAG 2.1 nível AA (contraste, navegação por teclado, hierarquia de títulos e alvos de toque >= 44×44px) e mantém exclusivamente o Modo Claro em todos os dispositivos.

## Assumptions

- **Imagens do sistema na v1**: As imagens atraentes das telas do sistema podem ser entregues como ilustrações/capturas de alta fidelidade estilizadas seguindo exatamente a identidade visual oficial (`docs/design-system.md`), garantindo coerência visual total desde o lançamento (podendo ser substituídas facilmente por capturas finais do aplicativo pronto sem alterar a estrutura da página).
- **Edição futura da seção "Sobre nós"**: Na v1, o conteúdo da seção "Sobre nós" reside em conteúdo editorial estruturado de fácil edição direta no projeto (sem necessidade de painel administrativo de gestão de conteúdo dedicado apenas para editar um texto institucional).
- **Escopo estritamente institucional e estático na v1**: A página inicial opera de forma puramente editorial e estática (sem exibir indicadores ou consultas de dados ao vivo da base na própria página, direcionando visitantes pelos atalhos de leitura para o catálogo e a inflação geral). Formulários de contato/suporte, blog de artigos, depoimentos de terceiros, planos pagos/assinaturas e banners de publicidade ficam fora do escopo da v1.
- **Alinhamento de vocabulário na interface pública**: Seguindo o manual de UX Writing (`docs/design-system.md`), a interface da página pública traduz conceitos internos para português cotidiano (por exemplo, "Entrar", "Criar conta", "Lista de compras", "Registrar visita ao mercado", "Mais ativos" / "Comparativo"), evitando qualquer estrangeirismo.
- **Consistência da referência do Design System**: Esta especificação referencia `docs/design-system.md` conforme a Constituição v1.3.0 (atualmente presente no repositório em `docs/system-design.md`, pendente apenas de alinhamento de nome de arquivo).
