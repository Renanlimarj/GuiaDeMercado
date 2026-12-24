# Feature Specification: Sistema de Pontuação por Registro de Preços e Ranking de Usuários

**Feature Branch**: `004-points-ranking`

**Created**: 2026-12-24

**Status**: Draft

**Input**: User description: "Sistema de pontuação que atribui pontos para usuários que registram novos preços para cada item em cada supermercado com uma tela de ranking exibindo os usuários mais ativos."

## Clarifications

### Session 2026-12-24

- Q: Quando um usuário confirma na compra que o preço de um produto em um supermercado continua igual ao último valor registrado (respeitando a janela mínima entre pontuações), isso também deve gerar pontos ou apenas preços com valor diferente devem pontuar? → A: Pontuar ambos igualmente após a janela de controle: +10 pts no primeiro preço do produto naquele supermercado e +5 pts tanto para preço alterado quanto para confirmação de que o preço continua vigente.
- Q: Além da janela mínima de 24 horas para o mesmo produto no mesmo supermercado, qual proteção contra abuso (spam de preços para inflar o ranking) o sistema deve aplicar na v1? → A: Janela de 24h por `(Usuário, Produto, Supermercado)` mais limite máximo de 100 registros pontuados por dia por usuário (horário de Brasília); preços registrados acima do limite continuam sendo salvos normalmente, mas sem pontuar até o dia seguinte.
- Q: Além dos filtros de escopo Geral (toda a plataforma) e Seguindo (pessoas que você segue), a tela de Ranking na v1 deve incluir também um filtro por Supermercado específico (por exemplo, ver quem mais registra preços em um dos seus supermercados favoritos)? → A: Sim, incluir na v1 o filtro por Supermercado (com atalho rápido para os supermercados favoritos do usuário e busca por outros supermercados), combinável com os filtros de período e escopo do Ranking.
- Q: Como os usuários que configuraram o perfil como Privado (`002-user-social-profile`) devem ser tratados na listagem do ranking Geral (inclusive quando filtrado por um supermercado específico)? → A: Omitir perfis privados do ranking `Geral` (inclusive quando filtrado por supermercado específico, exibindo ao próprio dono seus pontos no período e o aviso de perfil privado), mantendo-os visíveis no ranking `Seguindo` apenas para seguidores aprovados.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Atribuir pontos automaticamente ao registrar novos preços de produtos em supermercados (Priority: P1)

Como usuário do Guia de Mercado, quero receber pontos automaticamente sempre que eu registrar um novo preço válido de um produto do catálogo em um supermercado, para ser reconhecido pela minha contribuição à comunidade de forma justa e transparente.

**Why this priority**: É o motor do sistema de pontuação. Sem a atribuição consistente, auditável e protegida contra abusos no momento em que preços são registrados, o ranking não tem base confiável.

**Independent Test**: Pode ser testada integralmente registrando o primeiro preço de um produto em um supermercado (verificando crédito de +10 pontos), registrando uma atualização após a janela de controle (verificando +5 pontos), tentando repetir o mesmo produto no mesmo supermercado dentro de 24 horas (verificando bloqueio de pontuação duplicada) e desfazendo uma marcação de compra (verificando estorno automático dos pontos).

**Acceptance Scenarios**:

1. **Given** que um usuário autenticado registra um preço válido para um produto do catálogo (com EAN ou sem EAN cadastrado por administrador) em um supermercado que ainda não possuía nenhum preço registrado para aquele produto, **When** o registro de preço é salvo, **Then** o sistema atribui automaticamente **+10 pontos** ao usuário, grava o lançamento no extrato de pontos e exibe um feedback positivo discreto (ex.: `+10 pts`) sem interromper o fluxo de compra.
2. **Given** que já existe um preço anterior registrado para aquele produto naquele supermercado e o usuário atual não pontuou por esse mesmo par `(Produto, Supermercado)` nas últimas 24 horas, **When** o usuário registra um preço válido (seja um valor alterado ou a confirmação em 1 toque de que o último preço continua vigente, por item ou por kg), **Then** o sistema atribui automaticamente **+5 pontos** ao usuário e registra o lançamento no extrato.
3. **Given** que o mesmo usuário já recebeu pontos pelo registro de preço de um produto específico em um determinado supermercado há menos de 24 horas — ou já atingiu o limite de 100 registros pontuados no dia atual —, **When** ele registra novamente um preço (ou edita o preço já informado na mesma compra), **Then** o registro de preço é salvo normalmente, mas o sistema **não** atribui pontos adicionais para evitar pontuação inflada.
4. **Given** que o usuário registrou um preço em uma compra em andamento e ganhou pontos por esse item, **When** ele desfaz a conclusão do item na lista de compras (`003-shopping-list`, removendo o registro de preço daquela compra), **Then** o sistema estorna automaticamente os pontos correspondentes no extrato do usuário, mantendo o saldo e o ranking consistentes.
5. **Given** que o usuário conclui um item avulso de texto livre (sem vínculo ao catálogo) ou conclui um produto do catálogo optando por "Concluir sem preço", **When** a ação é salva, **Then** nenhum ponto é atribuído.
6. **Given** que o usuário registrou preços enquanto estava offline durante uma compra ativa (`003-shopping-list`), **When** a conexão retorna e os registros são sincronizados, **Then** os pontos elegíveis são calculados e creditados automaticamente sem duplicidade, respeitando a data/hora real de cada registro.

---

### User Story 2 - Consultar tela de Ranking dos usuários mais ativos (Priority: P1)

Como usuário do Guia de Mercado, quero acessar uma tela de Ranking exibindo os usuários mais ativos por pontuação em diferentes períodos (semana, mês e geral), comparando minha posição no ranking geral, entre as pessoas que sigo e também filtrando por um supermercado específico (com atalho para meus supermercados favoritos), para acompanhar os maiores colaboradores e me sentir motivado a contribuir mais.

**Why this priority**: É a interface central pedida pelo usuário para dar visibilidade às contribuições e criar engajamento saudável no aplicativo, inclusive em nível local por supermercado.

**Independent Test**: Pode ser testada com múltiplos usuários possuindo pontuações distintas em diferentes supermercados (incluindo empates e perfis públicos/privados), abrindo a tela de Ranking em viewport móvel (>= 320px), alternando entre períodos (`Esta semana`, `Este mês`, `Geral`), escopos (`Geral`, `Seguindo`) e filtro por `Supermercado`, verificando pódio Top 3, desempate determinístico, card fixo da posição do usuário atual e respeito à privacidade de perfis privados.

**Acceptance Scenarios**:

1. **Given** que existem usuários com pontos registrados no período atual, **When** o usuário autenticado abre a tela de Ranking em um dispositivo móvel, **Then** o sistema exibe por padrão o ranking de **Este mês** no escopo **Geral**, destacando visualmente o Top 3 (1º, 2º e 3º lugar) e listando os demais colocados com posição, avatar (ou iniciais), nome de exibição, `@handle`, total de pontos e quantidade de preços registrados no período.
2. **Given** que o usuário atual está abaixo das posições imediatamente visíveis na tela (ou ainda tem 0 pontos no período), **When** visualiza o Ranking, **Then** o sistema exibe um resumo destacado com sua própria posição e pontuação no período selecionado (ou incentivo para registrar seu primeiro preço quando tiver 0 pontos).
3. **Given** que o usuário quer analisar outro recorte temporal, social ou por estabelecimento, **When** seleciona os filtros de período (`Esta semana`, `Este mês`, `Geral`), escopo (`Geral`, `Seguindo`) e/ou um **Supermercado específico** (via atalho dos seus supermercados favoritos ou busca por estabelecimento), **Then** o ranking é recalculado exibindo exclusivamente os participantes e pontos obtidos dentro de todos os filtros combinados (contabilizando apenas registros de preço realizados naquele supermercado quando filtrado).
4. **Given** que dois usuários possuem exatamente a mesma pontuação no período filtrado, **When** o ranking é ordenado, **Then** o desempate é aplicado de forma consistente e previsível: primeiro por maior quantidade de preços registrados no período e, persistindo o empate, por quem alcançou a pontuação mais cedo.
5. **Given** que um usuário configurou seu perfil como **Privado** (`002-user-social-profile`), **When** outros usuários consultam o ranking **Geral**, **Then** esse perfil privado não é exibido na listagem pública; quando o próprio usuário privado abre o ranking **Geral**, visualiza seu total de pontos no período acompanhado de aviso claro de que perfis privados não entram na classificação pública (enquanto participa normalmente do ranking **Seguindo** entre seus seguidores aprovados).
6. **Given** que o usuário toca em um participante exibido no Ranking, **When** aciona o item da lista, **Then** o sistema abre o perfil daquele usuário (respeitando as regras de visibilidade de `002-user-social-profile`).
7. **Given** que nenhum usuário pontuou ainda no período ou no filtro `Seguindo`, **When** o Ranking é carregado, **Then** o sistema apresenta um estado vazio orientativo convidando o usuário a iniciar uma compra e registrar preços (ou seguir mais pessoas).

---

### User Story 3 - Visualizar extrato de pontos, regras de pontuação e pontuação no perfil (Priority: P2)

Como usuário do Guia de Mercado, quero consultar o extrato detalhado dos pontos que ganhei (ou tive estornados), entender claramente as regras de pontuação e visualizar minha pontuação acumulada no meu perfil, para ter confiança e transparência total sobre como minha posição no ranking é calculada.

**Why this priority**: Transparência no cálculo de pontos evita desconfiança dos usuários em relação ao ranking (especialmente quando a regra anti-spam de 24h ou um estorno é aplicado) e reforça a sensação de progresso pessoal.

**Independent Test**: Pode ser testada acessando o extrato de pontos a partir do Ranking ou do perfil após registrar preços e desfazer um item, verificando a listagem cronológica reversa de créditos e estornos, a coerência com o saldo exibido no perfil e a visualização do resumo "Como ganhar pontos".

**Acceptance Scenarios**:

1. **Given** que o usuário já registrou preços que geraram pontos ou estornos, **When** acessa seu **Extrato de Pontos**, **Then** visualiza seu saldo total, pontos do mês atual e a lista cronológica reversa (paginada) de lançamentos informando data/hora, produto, supermercado, motivo (ex.: `Primeiro preço no supermercado`, `Atualização de preço` ou `Estorno por remoção de registro`) e variação de pontos (`+10`, `+5`, `-10` ou `-5`).
2. **Given** que o usuário quer entender como o sistema atribui pontos, **When** toca em "Como funciona a pontuação" na tela de Ranking ou Extrato, **Then** o sistema apresenta um resumo objetivo das regras (pontos por primeiro preço, pontos por atualização/confirmação, janela de 24 horas por produto/supermercado, limite de 100 registros pontuados por dia, estorno ao desfazer e visibilidade de perfis privados).
3. **Given** que o usuário (ou um visitante autorizado conforme visibilidade do perfil) abre um perfil (`002-user-social-profile`), **When** visualiza o cabeçalho/resumo do perfil, **Then** é exibida a pontuação acumulada do usuário junto aos seus indicadores básicos.

---

### Edge Cases

- **Estorno que levaria saldo a negativo**: Como cada estorno referencia exatamente um lançamento de crédito anterior do mesmo registro de preço e só pode ser estornado uma única vez, o saldo do usuário nunca pode ficar negativo (mínimo `0 pontos`).
- **Atingimento do teto diário de 100 registros pontuados**: Ao ultrapassar 100 registros pontuados no mesmo dia (horário de Brasília), o usuário continua podendo concluir compras e registrar preços normalmente sem erros ou bloqueios, porém sem ganhar novos pontos até o dia seguinte (caso um registro pontuado do mesmo dia seja estornado, a vaga diária correspondente volta a ficar disponível).
- **Troca de supermercado do check-in durante compra em andamento (`003-shopping-list`)**: Se o usuário corrigir o supermercado do check-in depois de já ter registrado preços na compra atual, os pontos desses itens devem ser reavaliados em relação ao novo supermercado (estornando o lançamento antigo e aplicando a regra correta para o novo supermercado, sem duplicar pontuação).
- **Tentativa de registro duplicado simultâneo ou reenvio de fila offline**: Se o mesmo registro de preço for enviado duas vezes por oscilação de rede ou sincronização repetida, o sistema deve garantir que os pontos sejam atribuídos no máximo uma única vez por registro de preço elegível.
- **Mudança de perfil de Público para Privado (ou vice-versa)**: Ao alterar a visibilidade do perfil (`002-user-social-profile`), o usuário não perde nenhum ponto acumulado; sua presença no ranking geral público é ocultada imediatamente ao tornar o perfil `Privado` e restaurada imediatamente ao tornar o perfil `Público`.
- **Virada de semana ou mês no Ranking**: Os períodos `Esta semana` (segunda-feira 00:00 até domingo 23:59, horário de Brasília) e `Este mês` (do dia 1º às 00:00 até o último dia do mês às 23:59, horário de Brasília) devem considerar exclusivamente os lançamentos cuja data/hora de ocorrência pertença ao período, garantindo transição limpa sem perda do saldo `Geral`.
- **Produto ou supermercado excluído/desativado posteriormente**: Caso um produto seja desativado no catálogo posteriormente, os pontos já legitimamente conquistados permanecem preservados no saldo e o extrato continua legível exibindo o nome registrado no momento do lançamento.
- **Conectividade instável ao carregar Ranking ou Extrato**: Em caso de falha de rede ao abrir o Ranking ou o Extrato de Pontos, o sistema deve exibir estado de erro amigável com botão de nova tentativa sem travar a navegação.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST atribuir pontos automaticamente a usuários autenticados sempre que um registro de preço válido (`> R$ 0,00`) for salvo para um produto do catálogo (com EAN ou sem EAN cadastrado por administrador) em um supermercado.
- **FR-002**: O sistema MUST aplicar as seguintes regras de pontuação por registro elegível de preço:
  - **+10 pontos** quando o registro for o primeiro preço já registrado na plataforma para aquele par `(Produto, Supermercado)`;
  - **+5 pontos** quando já existir histórico de preço para aquele par `(Produto, Supermercado)` e o registro representar uma nova atualização de valor ou a confirmação de que o preço continua vigente.
- **FR-003**: O sistema MUST aplicar proteção anti-abuso impedindo que o mesmo usuário receba novos pontos pelo mesmo par `(Produto, Supermercado)` em um intervalo menor que **24 horas** desde sua última pontuação válida naquele mesmo par, limitando a pontuação a no máximo **100 registros pontuados por dia por usuário** (horário oficial de Brasília, mantendo o salvamento normal de preços acima do teto sem atribuir pontos) e impedindo ganho duplicado ao editar o valor de um item já pontuado na mesma compra.
- **FR-004**: O sistema MUST **não** atribuir pontos para itens avulsos de texto livre (sem vínculo ao catálogo global) nem para conclusões de itens sem informação de preço (`Concluir sem preço`).
- **FR-005**: O sistema MUST estornar automaticamente os pontos atribuídos a um registro de preço caso o usuário desfaça a conclusão daquele item durante a compra em andamento (`003-shopping-list`), e MUST reavaliar/ajustar os pontos sem duplicidade caso o usuário altere o supermercado do check-in durante a compra em andamento, garantindo que o saldo nunca seja negativo.
- **FR-006**: O sistema MUST garantir que nenhum registro de preço sincronizado após operação offline (`003-shopping-list`) ou reenviado por instabilidade de rede gere pontuação duplicada, contabilizando cada registro elegível exatamente uma vez com base na data/hora real em que o preço foi registrado.
- **FR-007**: Ao atribuir pontos por um registro de preço, o sistema MUST apresentar um feedback visual positivo e não bloqueante informando a quantidade de pontos ganhos (ex.: `+10 pts` ou `+5 pts`).
- **FR-008**: O sistema MUST disponibilizar uma tela de **Ranking** acessível a usuários autenticados exibindo os usuários mais ativos ordenados da maior para a menor pontuação, com destaque visual para os 3 primeiros colocados (Top 3) e carregamento paginado para os demais.
- **FR-009**: A tela de Ranking MUST suportar filtros combináveis de:
  - **Período**: `Esta semana` (segunda a domingo, horário oficial de Brasília), `Este mês` (padrão ao abrir, dia 1º ao último dia do mês, horário oficial de Brasília) e `Geral` (todo o histórico);
  - **Escopo**: `Geral` (todos os participantes elegíveis) e `Seguindo` (o próprio usuário e os usuários que ele segue com vínculo aprovado em `002-user-social-profile`);
  - **Supermercado**: `Todos os supermercados` (padrão) ou um supermercado específico — apresentando atalhos rápidos para os supermercados favoritos do usuário (`002-user-social-profile`) e busca por qualquer supermercado cadastrado — contabilizando exclusivamente os pontos oriundos de registros de preço realizados naquele estabelecimento.
- **FR-010**: Para cada participante listado no Ranking, o sistema MUST exibir posição, avatar (ou iniciais), nome de exibição, `@handle`, pontuação no período selecionado e quantidade de preços registrados que geraram pontos no período, permitindo tocar no item para abrir o perfil do usuário.
- **FR-011**: Em caso de empate na pontuação dentro de um período do Ranking, o sistema MUST desempatar deterministicamente por: (1) maior quantidade de preços pontuados no período e (2) menor data/hora em que o usuário atingiu aquela pontuação (quem chegou primeiro fica à frente).
- **FR-012**: A tela de Ranking MUST exibir em destaque a posição e a pontuação do próprio usuário no filtro selecionado (mesmo quando ele estiver fora dos primeiros colocados exibidos ou possuir `0 pontos`).
- **FR-013**: O sistema MUST respeitar integralmente a privacidade definida em `002-user-social-profile`: usuários com perfil `Privado` MUST continuar acumulando pontos e visualizando seu extrato pessoal, mas MUST ser omitidos da listagem pública do ranking `Geral` — inclusive quando filtrado por um supermercado específico, para não revelar quais estabelecimentos frequentam — (exibindo ao próprio dono no card pessoal seus pontos no período e o aviso de perfil privado), participando normalmente da classificação do ranking `Seguindo` apenas para seguidores aprovados (além de si mesmos).
- **FR-014**: O sistema MUST disponibilizar ao usuário autenticado um **Extrato de Pontos** em ordem cronológica reversa (paginado), exibindo saldo total, pontuação do mês atual e cada lançamento de crédito ou estorno (data/hora, produto, supermercado, motivo e pontos), além de uma seção resumida explicando "Como funciona a pontuação".
- **FR-015**: O sistema MUST exibir a pontuação acumulada no resumo do perfil do usuário (`002-user-social-profile`), respeitando a visibilidade do perfil.
- **FR-016**: O sistema MUST apresentar em todas as telas (Ranking, Extrato de Pontos e regras) estados consistentes e acessíveis de carregamento, estado vazio, erro com ação de recuperação e sucesso, funcionando prioritariamente em dispositivos móveis (a partir de 320px de largura, sem rolagem horizontal, alvos de toque >= 44x44px, navegação por teclado e conformidade WCAG 2.1 nível AA).

### Key Entities *(include if feature involves data)*

- **Lançamento de Pontuação (Point Ledger Entry)**: Representa um registro imutável de crédito ou estorno de pontos vinculado a uma ação específica de registro de preço.
  - Atributos principais: Identificador, Usuário, Registro de Preço de Origem, Produto (identificador e nome de referência), Supermercado (identificador e nome de referência), Motivo (`Primeiro preço no supermercado`, `Atualização/confirmação de preço` ou `Estorno`), Quantidade de Pontos (`+10`, `+5`, `-10` ou `-5`) e Data/Hora de Ocorrência.
- **Posição de Ranking (Ranking Position)**: Visão consolidada da classificação de um usuário em um determinado recorte de período (`Esta semana`, `Este mês` ou `Geral`), escopo (`Geral` ou `Seguindo`) e filtro opcional de `Supermercado`.
  - Atributos principais: Usuário (perfil e visibilidade), Posição, Pontuação no Período, Quantidade de Preços Pontuados no Período e Data/Hora da Última Pontuação (para desempate).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% dos registros de preço elegíveis (incluindo os sincronizados após modo offline) atribuem exatamente a pontuação correta (`+10` ou `+5`), e 100% das tentativas repetidas pelo mesmo usuário no mesmo par `(Produto, Supermercado)` dentro de 24 horas, acima do limite de 100 registros pontuados/dia ou desfeitas na compra aplicam corretamente o bloqueio ou o estorno sem gerar saldo negativo.
- **SC-002**: 100% dos perfis configurados como `Privado` permanecem ocultos do ranking `Geral` público, enquanto continuam com saldo e posição pessoal íntegros e visíveis para seguidores aprovados no ranking `Seguindo`.
- **SC-003**: A tela de Ranking (com pódio Top 3, posição do próprio usuário e listagem paginada) e o Extrato de Pontos carregam em menos de 1 segundo de tempo de resposta percebido para bases com até 10.000 usuários e 500.000 lançamentos de pontuação sob rede móvel típica.
- **SC-004**: Alternar filtros de período (`Esta semana`, `Este mês`, `Geral`), escopo (`Geral`, `Seguindo`) ou supermercado entrega resposta visual imediata em menos de 100 milissegundos e a tela inicial do Ranking carrega em até 2,5 segundos em dispositivos móveis intermediários sem deslocamentos inesperados de layout.
- **SC-005**: Pelo menos 90% dos usuários conseguem entender quantos pontos possuem, qual sua posição no ranking mensal e como ganhar mais pontos na primeira visita à tela de Ranking em telas de 320px a 375px, sem instruções externas.
- **SC-006**: Pontos atribuídos por um registro de preço ficam refletidos no saldo do usuário, no extrato e no ranking em até 5 segundos após a conclusão (ou sincronização) do registro de preço.

## Assumptions

- **Tabela inicial de pontuação (v1)**: Adota-se uma tabela simples e motivadora: **+10 pontos** para o primeiro preço já registrado de um produto em um supermercado (incentivando expandir a cobertura) e **+5 pontos** para atualizações ou confirmações posteriores de preço daquele produto naquele supermercado, com proteção anti-spam de **24 horas** por combinação `(Usuário, Produto, Supermercado)` e teto de **100 registros pontuados por dia** por usuário.
- **Foco exclusivo em registro de preços (v1)**: Conforme descrito pelo usuário, apenas registros válidos de preços de produtos do catálogo em supermercados geram pontos nesta versão. Pontuação por outras ações (como cadastro de produto, check-in isolado, seguir pessoas ou sequências diárias/streaks) fica fora do escopo da v1.
- **Gamificação enxuta sem resgate financeiro (v1)**: Pontos servem para reconhecimento comunitário e classificação no Ranking; níveis, medalhas/conquistas, recompensas financeiras, cupons ou troca de pontos por prêmios ficam explicitamente fora do escopo da v1.
- **Privacidade no Ranking (v1)**: Para respeitar integralmente a escolha de perfil `Privado` (`002-user-social-profile`), perfis privados não são exibidos no ranking `Geral` público, mas continuam pontuando normalmente, consultando seu extrato/posição e participando do ranking `Seguindo` entre seus seguidores aprovados.
- **Fuso horário dos períodos do Ranking**: Os limites de `Esta semana` (segunda a domingo) e `Este mês` (dia 1º ao último dia do mês) utilizam o horário oficial de Brasília, alinhado ao público brasileiro do aplicativo.
- **Acesso autenticado**: Alinhado a `002-user-social-profile`, a tela de Ranking e o Extrato de Pontos pertencem à área social/pessoal do aplicativo e exigem sessão autenticada com e-mail verificado.
