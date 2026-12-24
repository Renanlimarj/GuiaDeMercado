# Feature Specification: Avaliação de Supermercados por Nota (1 a 5)

**Feature Branch**: `005-supermarket-rating`

**Created**: 2026-12-24

**Status**: Draft

**Input**: User description: "Permitir que os usuários avaliem um supermercado com nota de 1 a 5, sem opção de incluir comentários pois não tenho como garantir que não haverá abuso com envio de palavroes"

## Clarifications

### Session 2026-12-24

- Q: Qual condição exata de check-in deve liberar o usuário a atribuir (ou atualizar) uma nota de 1 a 5 para um supermercado? → A: Ter realizado pelo menos um check-in naquele supermercado em qualquer momento (em compra em andamento ou concluída em `003-shopping-list`), mantendo a avaliação e futuras atualizações liberadas depois disso; usuários sem check-in prévio no estabelecimento visualizam a nota média normalmente, mas têm o envio de avaliação bloqueado com orientação clara.
- Q: A avaliação do supermercado na v1 deve consistir apenas em uma nota geral única de 1 a 5 estrelas ou deve incluir também notas separadas por critérios fixos pré-definidos (sem comentários de texto)? → A: Apenas uma nota geral única e inteira de 1 a 5 estrelas por supermercado, sem subcritérios nem comentários de texto.
- Q: Quando um usuário avaliar um supermercado com nota de 1 a 5, essa avaliação deve permanecer estritamente agregada (sem aparecer no feed social) ou deve ser registrada no histórico de ações do perfil e no feed de seguidores (`002-user-social-profile`)? → A: Manter estritamente agregada: a nota contribui para a média e distribuição do supermercado e aparece individualmente apenas para o próprio autor em "Minhas avaliações", sem gerar evento no histórico público nem no feed de seguidores.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Avaliar um supermercado com nota de 1 a 5 sem comentários (Priority: P1)

Como usuário autenticado do Guia de Mercado que já realizou check-in em um supermercado (`003-shopping-list`), quero atribuir, atualizar ou remover minha nota de 1 a 5 estrelas para esse supermercado (sem campo de comentários), para compartilhar minha satisfação real com o estabelecimento de forma rápida, objetiva e segura contra abusos.

**Why this priority**: É o núcleo do pedido: entregar uma avaliação numérica simples (1 a 5) livre de comentários de texto, vinculada a quem realmente fez check-in no supermercado, impedindo votos duplicados e permitindo correções quando a experiência do usuário muda.

**Independent Test**: Pode ser testada integralmente tentando avaliar um supermercado sem check-in (verificando bloqueio orientativo), realizando check-in naquele supermercado, verificando que não existe nenhum campo de texto/comentário, escolhendo uma nota inteira de 1 a 5, salvando e verificando a atualização da média, a substituição da nota ao reavaliar o mesmo supermercado e a remoção da própria avaliação.

**Acceptance Scenarios**:

1. **Given** que o usuário autenticado já realizou pelo menos um check-in em um supermercado (em compra em andamento ou concluída) e ainda não o avaliou, **When** acessa a tela desse supermercado, seleciona uma nota inteira de 1 a 5 estrelas (ex.: `4 estrelas`) e confirma o envio, **Then** o sistema registra a avaliação (sem solicitar nem exibir qualquer campo de comentário), confirma o salvamento com feedback claro e atualiza imediatamente a média e o total de avaliações daquele supermercado.
2. **Given** que o usuário autenticado nunca realizou check-in em um determinado supermercado, **When** visualiza os detalhes desse supermercado, **Then** consegue ver normalmente a média e a distribuição de notas, mas o envio de avaliação permanece bloqueado com aviso claro explicando que é necessário fazer pelo menos um check-in no supermercado para poder avaliá-lo.
3. **Given** que o usuário elegível já avaliou anteriormente um determinado supermercado com nota `3`, **When** retorna a esse supermercado e altera sua nota para `5`, **Then** o sistema atualiza sua avaliação existente em vez de criar uma segunda avaliação, mantém inalterada a contagem total de avaliadores e recalcula a nota média imediatamente.
4. **Given** que o usuário deseja retirar uma avaliação feita anteriormente, **When** aciona "Remover minha avaliação" e confirma a ação, **Then** sua avaliação é removida, o total de avaliações é decrementado em 1 e a nota média do supermercado é recalculada (retornando ao estado "Sem avaliações ainda" caso fosse a única avaliação).
5. **Given** que o usuário elegível tenta confirmar uma avaliação sem ter selecionado nenhuma estrela (ou com valor fora do intervalo inteiro de 1 a 5), **When** tenta enviar, **Then** o sistema impede o envio e destaca de forma acessível a necessidade de escolher uma nota de 1 a 5.
6. **Given** que ocorre falha momentânea de conectividade ao enviar ou alterar a nota, **When** o usuário confirma a avaliação, **Then** o sistema mantém a nota selecionada na tela, exibe mensagem amigável de erro de comunicação e oferece botão imediato para tentar novamente sem duplicar envios.

---

### User Story 2 - Consultar nota média e distribuição de avaliações de um supermercado (Priority: P1)

Como usuário do Guia de Mercado, quero visualizar a nota média, a quantidade de avaliações e a distribuição de notas (de 1 a 5 estrelas) de cada supermercado — tanto nos detalhes do estabelecimento quanto em resumos nas listas de favoritos e check-in —, para escolher melhor onde fazer minhas compras.

**Why this priority**: As avaliações só geram valor real para a comunidade quando a nota agregada fica facilmente visível nos momentos de escolha do supermercado.

**Independent Test**: Pode ser testada cadastrando múltiplas avaliações distintas para um supermercado (e mantendo outro sem avaliações) e verificando a exibição da nota média formatada com 1 casa decimal, contagem total, gráfico/distribuição por estrela (1 a 5), estado vazio quando não há avaliações e ausência de exposição de identidade dos avaliadores individuais.

**Acceptance Scenarios**:

1. **Given** que um supermercado possui avaliações registradas (por exemplo, duas notas `5` e uma nota `3`), **When** o usuário visualiza os detalhes desse supermercado em tela móvel (a partir de 320px), **Then** o sistema exibe a nota média arredondada com 1 casa decimal no padrão brasileiro (`4,3`), o total de avaliações (`3 avaliações`), a distribuição por nota (quantas avaliações receberam 5, 4, 3, 2 e 1 estrela) e, se o usuário autenticado já avaliou, a sua própria nota destacada.
2. **Given** que o usuário visualiza listas resumidas de supermercados (como supermercados favoritos em `002-user-social-profile`, busca de supermercados ou seleção de check-in em `003-shopping-list`), **When** os cartões são exibidos, **Then** cada supermercado mostra sua nota média e quantidade de avaliações (ou indicação discreta de `Sem avaliações` quando ainda não houver votos).
3. **Given** que um supermercado ainda não recebeu nenhuma avaliação, **When** o usuário abre seus detalhes, **Then** o sistema exibe um estado vazio orientativo (`Ainda sem avaliações`) com convite claro para ser o primeiro a dar uma nota de 1 a 5.
4. **Given** que o usuário consulta as avaliações de um supermercado, **When** visualiza a tela de detalhes, **Then** são exibidos apenas os dados agregados (média, total e distribuição por estrelas) e a própria nota do usuário atual, sem listar individualmente quem deu qual nota e sem nenhuma área de comentários.
5. **Given** que o usuário autenticado já avaliou um ou mais supermercados, **When** acessa "Minhas avaliações" em sua área pessoal, **Then** visualiza a lista de todos os supermercados que avaliou com sua nota (1 a 5 estrelas) e a data da última atualização, podendo tocar em qualquer item para abrir o supermercado ou alterar/remover sua nota (ou visualiza um estado vazio orientativo caso ainda não tenha avaliado nenhum supermercado).

---

### User Story 3 - Avaliar supermercado rapidamente após finalizar uma compra (Priority: P2)

Como usuário do Guia de Mercado que acabou de concluir uma compra com check-in em um supermercado (`003-shopping-list`), quero receber um convite rápido e opcional na tela de resumo da compra para dar (ou atualizar) minha nota de 1 a 5 àquele supermercado, para registrar minha avaliação enquanto a experiência está fresca na memória sem atrapalhar o encerramento da compra.

**Why this priority**: Aumenta significativamente o volume e a qualidade das avaliações no momento mais natural da jornada (logo após sair do supermercado), sem adicionar atrito obrigatório.

**Independent Test**: Pode ser testada finalizando uma compra em `003-shopping-list` em um supermercado ainda não avaliado e em um já avaliado pelo usuário, verificando a exibição do cartão opcional de avaliação (com nota anterior pré-carregada se existir), a possibilidade de avaliar em poucos toques ou dispensar o convite sem bloqueio.

**Acceptance Scenarios**:

1. **Given** que o usuário acabou de finalizar uma compra (`003-shopping-list`) em um supermercado específico, **When** a tela de resumo da compra concluída é exibida, **Then** o sistema apresenta um bloco opcional e discreto perguntando "Como foi sua experiência em [Nome do Supermercado]?" com seletor de 1 a 5 estrelas (pré-selecionando a nota anterior caso o usuário já tenha avaliado esse estabelecimento) e opção clara para ignorar/fechar.
2. **Given** que o usuário seleciona uma nota de 1 a 5 nesse convite pós-compra e confirma, **Then** a avaliação é salva (ou atualizada), exibe confirmação discreta de agradecimento e atualiza a média do supermercado sem sair da tela de resumo.
3. **Given** que o usuário opta por não avaliar naquele momento, **When** ignora ou fecha o bloco de convite, **Then** o resumo da compra continua acessível normalmente sem nenhuma penalidade ou bloqueio.

---

### Edge Cases

- **Nota fora do intervalo permitido ou fracionada**: Qualquer tentativa de enviar valor menor que `1`, maior que `5`, decimal (ex.: `3,5`) ou não numérico deve ser rejeitada com mensagem clara, aceitando estritamente os inteiros `1`, `2`, `3`, `4` ou `5`.
- **Tentativa de enviar texto ou comentário**: A interface e o modelo de dados não devem possuir campo de comentário/texto livre em nenhuma etapa da avaliação, garantindo que nenhum texto arbitrário possa ser armazenado ou exibido.
- **Toques rápidos repetidos ou envio simultâneo do mesmo usuário**: Cliques consecutivos no botão de confirmar avaliação devem ser bloqueados durante o salvamento; se duas tentativas simultâneas do mesmo usuário para o mesmo supermercado ocorrerem, deve prevalecer um único registro de avaliação por par `(Usuário, Supermercado)`.
- **Cálculo e exibição de média com divisão inexata**: Médias com dízimas (ex.: `(5 + 5 + 3) / 3 = 4,333...`) devem ser exibidas consistentemente arredondadas para 1 casa decimal no formato brasileiro (`4,3`), evitando variação entre telas.
- **Usuário não autenticado tentando avaliar**: Se um visitante sem login tentar acessar a avaliação de um supermercado, o sistema deve redirecioná-lo para a tela de acesso (`002-user-social-profile`) e trazê-lo de volta à tela do supermercado após o login (validando em seguida se ele possui check-in prévio naquele estabelecimento).
- **Usuário autenticado sem check-in prévio tentando avaliar**: Se um usuário autenticado tentar avaliar um supermercado no qual nunca fez check-in (`003-shopping-list`), o sistema deve bloquear a submissão (tanto na interface quanto na validação do serviço) e exibir orientação clara explicando que é preciso realizar ao menos um check-in no supermercado antes de avaliá-lo.
- **Troca de supermercado do check-in durante compra em andamento (`003-shopping-list`)**: Caso o usuário corrija o supermercado do check-in antes de finalizar a compra, a elegibilidade para avaliar deve considerar os check-ins válidos mantidos pelo usuário (liberando o supermercado corrigido e não mantendo elegibilidade artificial no supermercado descartado caso o usuário nunca tenha tido outro check-in válido lá).
- **Alteração ou remoção da única avaliação de um supermercado**: Quando a última avaliação existente é removida, o supermercado deve voltar imediatamente ao estado "Sem avaliações ainda" (total `0`, sem exibir nota `0,0` enganosa).
- **Mudança de perfil para Privado (`002-user-social-profile`)**: Como as avaliações são exibidas exclusivamente de forma agregada (média e distribuição por estrelas) sem expor identidade individual, a nota registrada por um usuário de perfil privado permanece contabilizada normalmente na média sem comprometer sua privacidade.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST permitir que usuários autenticados (com e-mail verificado, conforme `002-user-social-profile`) avaliem um supermercado cadastrado utilizando exclusivamente uma **nota inteira de 1 a 5** (`1`, `2`, `3`, `4` ou `5` estrelas), exigindo obrigatoriamente que o usuário possua **pelo menos um check-in registrado naquele supermercado** (`003-shopping-list`, em compra em andamento ou concluída); na ausência de check-in prévio, o sistema MUST bloquear o envio da avaliação e exibir orientação clara ao usuário.
- **FR-002**: O sistema MUST **proibir e omitir completamente** qualquer campo de comentário, texto livre, título ou anexo de mídia no fluxo de avaliação de supermercados, evitando na origem o envio de palavrões ou conteúdo ofensivo.
- **FR-003**: O sistema MUST garantir unicidade de avaliação por par `(Usuário, Supermercado)`: cada usuário pode manter no máximo **uma** avaliação ativa por supermercado, podendo atualizá-la (substituindo a nota anterior) ou removê-la mediante confirmação a qualquer momento.
- **FR-004**: O sistema MUST calcular e exibir para cada supermercado:
  - A **nota média** das avaliações registradas (arredondada para 1 casa decimal no padrão brasileiro, ex.: `4,5`, quando houver ao menos 1 avaliação);
  - A **quantidade total de avaliações** recebidas;
  - A **distribuição por estrela** (contagem para cada nota de `5` a `1`) na tela de detalhes do supermercado;
  - O estado claro `Sem avaliações ainda` quando o total for `0` (sem exibir nota `0,0`).
- **FR-005**: O sistema MUST exibir a nota média e a quantidade de avaliações (ou estado sem avaliações) tanto na tela de detalhes do supermercado quanto nos cartões resumidos de supermercados exibidos em outras áreas do aplicativo (como busca de supermercados, supermercados favoritos em `002-user-social-profile` e seleção de check-in em `003-shopping-list`).
- **FR-006**: O sistema MUST preservar a privacidade dos avaliadores exibindo publicamente apenas os dados agregados (média, contagem total e distribuição de 1 a 5 estrelas), exibindo individualmente apenas a própria nota do usuário autenticado (na tela do supermercado e em "Minhas avaliações") e **não** gerando eventos individuais de nota no histórico público de ações nem no feed de seguidores (`002-user-social-profile`).
- **FR-007**: Ao finalizar uma compra com check-in em supermercado (`003-shopping-list`), o sistema MUST apresentar no resumo da compra um convite rápido e opcional para avaliar (ou atualizar a nota de) aquele supermercado de 1 a 5 estrelas, dispensável em um toque sem bloquear o encerramento da compra.
- **FR-008**: O sistema MUST exibir a lista das avaliações feitas pelo próprio usuário (supermercado, nota atribuída e data da última atualização) em sua área pessoal, permitindo navegar para o supermercado ou ajustar/remover a nota facilmente.
- **FR-009**: O sistema MUST exigir sessão autenticada para registrar, editar ou remover avaliações (redirecionando visitantes não autenticados para login com retorno à tela do supermercado), mantendo a visualização agregada da média e contagem acessível conforme as regras de visibilidade das telas onde o supermercado aparece.
- **FR-010**: O sistema MUST prevenir envios duplicados durante salvamento, atualização ou remoção de nota e apresentar estados consistentes e acessíveis de carregamento, estado vazio, erro com ação de recuperação (preservando a nota selecionada) e confirmação de sucesso.
- **FR-011**: O seletor de avaliação de 1 a 5 estrelas MUST funcionar prioritariamente em dispositivos móveis (a partir de 320px de largura), sem rolagem horizontal, com alvos de toque de no mínimo 44x44px para cada estrela, rótulos textuais acessíveis indicando o significado de cada nota (`1 estrela — Muito ruim` até `5 estrelas — Excelente`), operação completa por teclado (setas/Tab/Enter) e conformidade WCAG 2.1 nível AA.

### Key Entities *(include if feature involves data)*

- **Avaliação de Supermercado (Supermarket Rating)**: Representa a avaliação numérica única atribuída por um usuário a um supermercado específico (estritamente sem comentário textual).
  - Atributos principais: Identificador, Usuário Autor, Supermercado (chave única combinada `(Usuário, Supermercado)`), Nota (`1`, `2`, `3`, `4` ou `5`), Data de Criação e Data da Última Atualização.
- **Resumo de Avaliações do Supermercado (Supermarket Rating Summary)**: Visão agregada das avaliações recebidas por um supermercado.
  - Atributos principais: Supermercado, Nota Média (quando total > 0), Quantidade Total de Avaliações e Contagem por Nota (`1`, `2`, `3`, `4` e `5`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Usuários conseguem atribuir ou atualizar uma nota de 1 a 5 para um supermercado em um dispositivo móvel em menos de 10 segundos (em no máximo 2 toques: selecionar a estrela e confirmar).
- **SC-002**: 100% das avaliações armazenadas respeitam estritamente valores inteiros entre 1 e 5, com zero campos de texto livre/comentários, 100% de bloqueio a usuários sem check-in prévio naquele supermercado e zero duplicidade de avaliação ativa para o mesmo par `(Usuário, Supermercado)`.
- **SC-003**: A nota média, o total de avaliações e a distribuição por estrela de um supermercado refletem criações, edições e remoções de notas em até 3 segundos após a confirmação da ação, com 100% de precisão matemática no recálculo.
- **SC-004**: O carregamento da tela de detalhes de um supermercado com seu resumo agregado de avaliações retorna em menos de 1 segundo de tempo de resposta percebido para bases com até 100.000 avaliações sob rede móvel típica, e a seleção de estrelas entrega feedback visual imediato em menos de 100 milissegundos.
- **SC-005**: Pelo menos 95% dos usuários conseguem avaliar ou atualizar a nota de um supermercado na primeira tentativa sem instruções externas, usando apenas toque em telas de 320px a 375px (incluindo navegação assistiva por teclado/leitor de tela).

## Assumptions

- **Proibição absoluta de comentários (v1)**: Por decisão explícita para evitar abusos e envio de palavrões sem necessidade de moderação textual, não existe campo de comentário, título ou texto livre em nenhum ponto da avaliação.
- **Nota única inteira de 1 a 5 (v1)**: A avaliação utiliza uma única nota geral inteira de 1 a 5 estrelas por supermercado. Meia estrela (ex.: `4,5`) e avaliações separadas por critérios (preço, limpeza, atendimento, filas) ficam fora do escopo da v1.
- **Elegibilidade para avaliar (v1)**: Apenas usuários autenticados com e-mail verificado que já tenham realizado **pelo menos um check-in** naquele supermercado (`003-shopping-list`, em compra em andamento ou concluída) podem atribuir ou atualizar uma nota para o estabelecimento, garantindo avaliações vinculadas a visitas registradas no aplicativo.
- **Sem impacto no sistema de pontuação (`004-points-ranking`) na v1**: Alinhado à especificação `004-points-ranking` (que pontua exclusivamente registros válidos de preços de produtos), avaliar um supermercado não atribui pontos no ranking, evitando distorções por avaliações aleatórias motivadas apenas por pontos.
- **Exibição estritamente agregada (v1)**: Para preservar simplicidade e privacidade (incluindo usuários com perfil `Privado` de `002-user-social-profile`), as telas de supermercado exibem apenas a média, a quantidade total e a distribuição por estrelas — sem listar publicamente o nome/perfil de cada avaliador individual e sem publicar notas individuais no histórico social ou feed de seguidores.
- **Conectividade (v1)**: O registro, atualização e remoção de avaliações operam sobre a base online centralizada para garantir unicidade por `(Usuário, Supermercado)` e recálculo consistente da média, preservando a estrela escolhida na interface com opção de tentar novamente em caso de falha momentânea de rede.
