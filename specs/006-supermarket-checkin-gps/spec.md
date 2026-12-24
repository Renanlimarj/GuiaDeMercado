# Feature Specification: Check-in de Supermercado Assistido por GPS ao Iniciar Compra

**Feature Branch**: `006-supermarket-checkin-gps`

**Created**: 2026-12-24

**Status**: Draft

**Input**: User description: "Opção para o usuário realizar o checkin quando iniciar a compra de um supermercado. Nesse momento, ele pode ser auxiliado com o GPS do smartphone para indicar os supermercados próximos a ele. Esse será o supermercado onde os preços serão registrados conforme ele for concluindo a lista e indicando os preços."

## Clarifications

### Session 2026-12-24

- Q: De onde devem vir os supermercados próximos exibidos pelo GPS na v1: apenas da base interna do aplicativo (com ponto extensível para integração futura) ou já integrados a um serviço externo de mapas/lugares? → A: Usar apenas os supermercados cadastrados na base interna na v1 (alimentada por carga inicial e novos cadastros com GPS), deixando um ponto extensível preparado para integrar um serviço externo de mapas/lugares no futuro.
- Q: Quem deve poder cadastrar um novo supermercado na base do aplicativo durante o fluxo de check-in (e com qual controle para evitar estabelecimentos duplicados)? → A: Qualquer usuário autenticado pode cadastrar e usar imediatamente o novo supermercado no check-in (com alerta de duplicidade em até 150 m), ficando o estabelecimento marcado como `Pendente de revisão` para que administradores possam confirmar ou mesclar eventuais duplicatas preservando check-ins, preços e avaliações já registrados.
- Q: O GPS do smartphone deve atuar apenas como um auxílio opcional para sugerir os supermercados próximos, ou o sistema deve bloquear o check-in caso o usuário não esteja fisicamente próximo do supermercado? → A: Auxílio opcional: o GPS agiliza a escolha sugerindo os supermercados próximos, mas o usuário sempre pode realizar check-in manualmente (por favoritos, busca ou novo cadastro) mesmo sem GPS ou à distância.
- Q: Quando um usuário fizer check-in em um supermercado ao iniciar uma compra, esse check-in em tempo real deve aparecer no histórico social e no feed de seguidores (`002-user-social-profile`) ou permanecer privado para não expor a localização física da pessoa naquele momento? → A: Manter o check-in em tempo real privado (visível apenas no histórico pessoal do próprio usuário), sem publicar evento no feed de seguidores anunciando onde a pessoa está naquele momento.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Realizar check-in com sugestão de supermercados próximos via GPS ao iniciar compra (Priority: P1)

Como usuário autenticado do Guia de Mercado chegando a um supermercado, quero iniciar minha compra realizando check-in com auxílio do GPS do meu smartphone para ver imediatamente os supermercados próximos a mim e confirmar em qual estou, para vincular a compra e registrar os preços dos itens no estabelecimento correto com rapidez.

**Why this priority**: É o objetivo central da funcionalidade: reduzir o esforço de selecionar o supermercado correto na hora de começar a compra usando a localização do smartphone e garantir que todos os preços informados na lista sejam atribuídos ao local certo.

**Independent Test**: Pode ser testada integralmente abrindo o fluxo de check-in em dispositivo móvel com permissão de localização concedida próximo a supermercados com coordenadas cadastradas, verificando a ordenação por distância, o destaque de proximidade imediata (<= 150 m), a confirmação explícita do check-in e o vínculo automático da compra ativa àquele supermercado para consulta e registro de preços.

**Acceptance Scenarios**:

1. **Given** que o usuário autenticado inicia a compra de uma lista (`003-shopping-list`) ou aciona a opção de check-in com permissão de localização concedida, **When** a tela de check-in é aberta, **Then** o sistema obtém a localização atual do smartphone sob demanda e exibe os supermercados cadastrados em um raio de até 2 km ordenados do mais próximo para o mais distante, mostrando nome, bairro/endereço resumido, distância aproximada (ex.: `60 m` ou `1,2 km`), nota média (`005-supermarket-rating`) e selo quando for supermercado favorito (`002-user-social-profile`).
2. **Given** que há um supermercado muito próximo da posição atual do usuário (distância igual ou inferior a 150 m), **When** os resultados de proximidade são exibidos, **Then** o sistema destaca esse estabelecimento no topo como sugestão principal ("Você parece estar aqui") com ação de confirmação em 1 toque, exigindo sempre confirmação explícita do usuário antes de efetivar o check-in.
3. **Given** que o usuário seleciona e confirma o supermercado desejado na lista de proximidade, **When** o check-in é concluído, **Then** o sistema registra o check-in (com usuário, supermercado e data/hora), vincula imediatamente a lista de compras ativa (`003-shopping-list`) àquele supermercado, passa a consultar e gravar todos os preços informados nos itens da lista para esse estabelecimento e libera o usuário para avaliar esse supermercado (`005-supermarket-rating`).
4. **Given** que o usuário aciona check-in a partir do atalho principal do aplicativo sem ter escolhido uma lista antes, **When** confirma o check-in no supermercado, **Then** o sistema permite vincular uma lista existente `Em elaboração` ou iniciar imediatamente uma nova compra vinculada àquele supermercado.
5. **Given** que o GPS já obteve a posição para sugerir os supermercados (ou o usuário fechou a tela de check-in), **When** o fluxo termina, **Then** o aplicativo libera imediatamente o uso da localização, sem manter rastreamento contínuo em segundo plano para preservar bateria e privacidade.

---

### User Story 2 - Selecionar ou cadastrar supermercado quando GPS for negado, impreciso ou não listar o local (Priority: P1)

Como usuário do Guia de Mercado, quero poder escolher um dos meus supermercados favoritos, buscar manualmente por nome/bairro ou cadastrar um novo supermercado (capturando a localização do GPS quando disponível) caso eu recuse o acesso ao GPS, o sinal esteja indisponível ou o estabelecimento ainda não conste na lista de próximos, para nunca ficar impedido de fazer check-in e iniciar minha compra.

**Why this priority**: Dispositivos móveis frequentemente têm permissão de localização negada, sinal de GPS degradado dentro de shoppings/galpões ou supermercados novos ainda não cadastrados; o fallback manual e o cadastro rápido com coordenadas garantem 100% de usabilidade.

**Independent Test**: Pode ser testada negando permissão de GPS (verificando fallback imediato para favoritos e busca manual), simulando ausência de supermercados no raio de 2 km e cadastrando um novo supermercado com e sem coordenadas de GPS, validando a detecção de possível duplicidade próxima.

**Acceptance Scenarios**:

1. **Given** que o usuário recusa a permissão de localização ou o aparelho não consegue obter sinal de GPS, **When** a tela de check-in é exibida, **Then** o sistema informa de forma amigável que a busca por proximidade está indisponível (com opção opcional para tentar novamente ou habilitar a localização) e exibe imediatamente seus supermercados favoritos e o campo de busca manual por nome, rede ou bairro.
2. **Given** que o usuário tem GPS ativo mas não existem supermercados cadastrados em um raio de até 2 km (ou o supermercado onde está não aparece na lista), **When** visualiza os resultados, **Then** o sistema apresenta estado claro ("Nenhum supermercado encontrado por perto" ou "Não encontrou seu supermercado?") com acesso imediato à busca geral, aos favoritos e ao botão "Cadastrar este supermercado".
3. **Given** que o usuário opta por cadastrar um novo supermercado durante o check-in com GPS disponível, **When** preenche nome obrigatório (2 a 100 caracteres), bairro/cidade e rede opcionais e confirma, **Then** o sistema verifica se já existe estabelecimento semelhante muito próximo (até 150 m) para evitar duplicidade; não havendo duplicidade (ou confirmando que é outro local), cria o supermercado em status `Pendente de revisão` (ou `Verificado` quando criado por administrador) associando as coordenadas atuais para futuras buscas por proximidade e já conclui o check-in nele imediatamente.
4. **Given** que o usuário digita o nome de um supermercado semelhante a um estabelecimento já existente no mesmo raio de até 150 m, **When** tenta criar o novo supermercado, **Then** o sistema exibe o estabelecimento já existente perguntando se o usuário deseja fazer check-in nele em vez de criar um registro duplicado.

---

### User Story 3 - Visualizar check-in ativo, corrigir supermercado da compra e consultar histórico de check-ins (Priority: P2)

Como usuário do Guia de Mercado, quero visualizar claramente em qual supermercado estou com check-in ativo durante minha compra, poder trocar o estabelecimento caso tenha escolhido errado (por exemplo, por imprecisão de GPS entre lojas vizinhas) e consultar meu histórico de check-ins realizados, para manter total confiança de que os preços estão sendo gravados no lugar certo.

**Why this priority**: Em ruas comerciais com múltiplos mercados próximos, a imprecisão de GPS pode levar a escolher a loja ao lado; permitir correção transparente e consulta ao histórico protege a qualidade da base de preços.

**Independent Test**: Pode ser testada realizando check-in em um supermercado, verificando o banner/cabeçalho de check-in ativo na compra, trocando para outro supermercado (tanto antes quanto depois de registrar preços), verificando a reassociação dos preços da compra atual e consultando o histórico pessoal de check-ins.

**Acceptance Scenarios**:

1. **Given** que o usuário confirmou check-in em um supermercado e está realizando sua compra (`003-shopping-list`), **When** navega pela lista de compras, **Then** o nome do supermercado ativo permanece claramente visível no topo da tela indicando que os preços informados estão sendo registrados naquele estabelecimento.
2. **Given** que o usuário percebe que fez check-in no supermercado vizinho por engano antes de finalizar a compra, **When** aciona "Trocar supermercado" e seleciona o estabelecimento correto (via GPS, favoritos ou busca) confirmando a troca, **Then** o sistema atualiza o supermercado do check-in ativo, recarrega as referências de últimos preços do novo estabelecimento e reassocia eventuais preços já informados nesta compra em andamento (reavaliando a pontuação em `004-points-ranking` e a elegibilidade de avaliação em `005-supermarket-rating`).
3. **Given** que o usuário concluiu compras ou realizou check-ins anteriores, **When** acessa seu histórico pessoal de check-ins, **Then** visualiza em ordem cronológica reversa os supermercados visitados com data/hora de cada check-in e atalho para a compra correspondente ou tela do supermercado.
4. **Given** que o usuário já possui uma compra em andamento (`Em compra`) com check-in ativo, **When** tenta iniciar um novo check-in pelo aplicativo, **Then** o sistema exibe um aviso claro identificando a compra em andamento e permite escolher entre retomar a compra ativa ou iniciar uma nova compra (encerrando ou substituindo o check-in anterior conforme escolha).

---

### Edge Cases

- **Permissão de localização negada permanentemente pelo sistema operacional**: O sistema deve exibir aviso discreto explicando como reativar nas configurações caso o usuário deseje no futuro, sem bloquear em nenhum momento a escolha por favoritos, busca manual ou cadastro de supermercado.
- **Demora excessiva ou timeout ao obter leitura de GPS (ex.: interior de supermercado com teto metálico)**: Se o GPS não responder em até 5 segundos, o sistema deve interromper a espera sem travar a tela, manter os favoritos e a busca manual imediatamente utilizáveis e oferecer um botão "Tentar localização novamente".
- **Leitura de GPS com baixa precisão (margem de erro elevada, ex.: > 300 m)**: Quando o dispositivo informar baixa precisão na localização, o sistema deve exibir os resultados próximos sem afirmar "Você parece estar aqui" com excesso de confiança, indicando de forma clara que a localização está aproximada para que o usuário confira o estabelecimento antes de confirmar.
- **Dois ou mais supermercados muito próximos (ex.: na mesma rua ou galeria, ambos <= 150 m)**: O sistema deve listar ambos claramente com distância, rede e bairro/endereço resumido para evitar seleção incorreta, sem auto-confirmar nenhum deles.
- **Usuário já possui uma compra com check-in ativo em andamento**: Ao tentar iniciar um novo check-in enquanto já existe outra compra `Em compra` aberta, o sistema deve avisar claramente o usuário permitindo retomar a compra ativa ou encerrar/substituir conforme escolha explícita.
- **Privacidade de coordenadas do usuário**: As coordenadas exatas do smartphone capturadas no momento do check-in servem apenas para ordenar supermercados próximos (ou posicionar um novo supermercado cadastrado) e nunca devem ser expostas publicamente a outros usuários.
- **Falha de conectividade ao confirmar check-in**: Caso a conexão oscile no momento de confirmar o check-in, o sistema deve manter a seleção do supermercado na tela, exibir mensagem clara de falha de rede e oferecer botão de nova tentativa sem duplicar registros de check-in.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST disponibilizar um fluxo de **Check-in de Supermercado** para usuários autenticados (com e-mail verificado) ao iniciar uma compra a partir de uma lista de compras (`003-shopping-list`) ou pelo atalho de iniciar compra/check-in no aplicativo.
- **FR-002**: Ao abrir a tela de check-in, o sistema MUST oferecer auxílio opcional via **GPS do smartphone** (mediante solicitação transparente de permissão e leitura sob demanda) para listar os supermercados cadastrados próximos em um raio inicial de até **2 km**, ordenados do mais próximo para o mais distante, exibindo nome, bairro/cidade (ou endereço resumido), distância aproximada formatada em metros (`m`) ou quilômetros (`km`), nota média (`005-supermarket-rating`) e indicação quando for supermercado favorito (`002-user-social-profile`).
- **FR-003**: Quando houver um único supermercado com distância igual ou inferior a **150 m** e precisão adequada de GPS (margem de erro <= 300 m), o sistema MUST destacá-lo no topo como sugestão principal ("Você parece estar aqui") para confirmação em 1 toque; o sistema MUST exigir confirmação explícita do usuário antes de registrar qualquer check-in (nunca realizar check-in automático silencioso).
- **FR-004**: O sistema MUST respeitar limite máximo de espera de **5 segundos** para obtenção da localização GPS e encerrar/liberar imediatamente o acesso ao sensor de localização após obter as coordenadas ou sair da tela de check-in, sem realizar rastreamento em segundo plano.
- **FR-005**: Independentemente da disponibilidade ou permissão do GPS, a tela de check-in MUST apresentar acesso imediato e não bloqueante aos **supermercados favoritos** do usuário (`002-user-social-profile`), a uma **busca textual** por nome, rede ou bairro/cidade (ignorando maiúsculas/minúsculas e acentos) e à opção de **cadastrar um novo supermercado**.
- **FR-006**: Ao cadastrar um novo supermercado a partir do check-in, o sistema MUST exigir nome (2 a 100 caracteres), permitir estruturar a localização brasileira com **Estado (UF)** (derivando automaticamente a macrorregião), **Cidade** (até 80 caracteres), **Bairro** (até 80 caracteres) e **Rede/Bandeira** (até 60 caracteres), associar opcionalmente as coordenadas atuais do GPS (quando disponíveis e consentidas) para habilitar futuras sugestões de proximidade, alertar o usuário caso já exista supermercado com nome semelhante dentro de **150 m** para evitar duplicidade e marcar estabelecimentos criados por usuários comuns com status de curadoria `Pendente de revisão` (permitindo uso imediato no check-in e posterior confirmação ou mesclagem por administradores preservando check-ins, preços e avaliações vinculadas).
- **FR-007**: Ao confirmar o check-in, o sistema MUST criar um registro de check-in (usuário, supermercado, data/hora e compra vinculada), definir aquele supermercado como o **estabelecimento ativo da compra** em `003-shopping-list` (para consulta do último preço e gravação de todos os novos preços informados ao concluir itens da lista, alimentação de pontos em `004-points-ranking` e liberação de elegibilidade para avaliação em `005-supermarket-rating`).
- **FR-008**: Enquanto a compra vinculada ao check-in estiver ativa (`Em compra`), o sistema MUST manter visível o supermercado do check-in na tela da lista de compras e permitir **trocar o supermercado do check-in** mediante confirmação explícita, atualizando as referências de últimos preços e reassociando eventuais preços já registrados nessa compra ao estabelecimento corrigido (em conformidade com `003-shopping-list`, `004-points-ranking` e `005-supermarket-rating`).
- **FR-009**: O sistema MUST impedir a abertura simultânea de múltiplos check-ins conflitantes sem ciência do usuário, avisando caso já exista uma compra ativa `Em compra` e oferecendo retomar a compra em andamento ou iniciar uma nova.
- **FR-010**: O sistema MUST disponibilizar ao usuário autenticado seu **histórico pessoal de check-ins** em ordem cronológica reversa (paginado), exibindo supermercado, data/hora e acesso à compra ou tela do supermercado correspondente.
- **FR-011**: O sistema MUST proteger a privacidade e a segurança física do usuário nunca exibindo coordenadas exatas a terceiros e **não** publicando check-ins em tempo real no histórico público do perfil nem no feed de seguidores (`002-user-social-profile`), mantendo o registro do check-in restrito ao histórico pessoal do próprio usuário e utilizando o GPS exclusivamente sob demanda para descoberta de supermercados próximos e posicionamento de novos estabelecimentos cadastrados.
- **FR-012**: O sistema MUST oferecer um ponto extensível para consultar opcionalmente uma fonte externa de lugares/supermercados próximos no futuro, operando na v1 sobre a base cadastrada de supermercados do aplicativo com fallback imediato e não bloqueante para busca manual e cadastro rápido.
- **FR-013**: O sistema MUST apresentar em todos os fluxos de check-in (solicitação de GPS, carregamento de próximos, lista vazia, permissão negada, busca, cadastro, troca e histórico) estados consistentes e acessíveis de carregamento, estado vazio, erro com ação de recuperação e confirmação de sucesso, com design mobile-first (a partir de 320px, sem rolagem horizontal, alvos >= 44x44px, navegação por teclado e conformidade WCAG 2.1 nível AA).

### Key Entities *(include if feature involves data)*

- **Check-in de Supermercado (Supermarket Check-in)**: Representa a confirmação explícita de que um usuário iniciou uma visita/compra em um supermercado específico em determinado momento.
  - Atributos principais: Identificador, Usuário, Supermercado, Lista de Compras Vinculada (quando associada), Status (`Ativo`, `Concluído` ou `Cancelado`), Origem da Seleção (`Sugestão GPS`, `Favoritos`, `Busca Manual` ou `Novo Cadastro`), Data/Hora de Início e Data/Hora de Encerramento.
- **Supermercado (Supermarket)** *(extensão com localização sobre a entidade compartilhada em `002`, `003`, `005` e `007`)*: Representa o estabelecimento físico onde o check-in e os registros de preço ocorrem.
  - Atributos principais: Identificador, Nome do Supermercado, Estado/UF (com derivação automática de Macrorregião), Cidade (opcional), Bairro (opcional), Rede/Bandeira (opcional), Endereço Resumido (opcional), Localização Geográfica opcional (latitude e longitude para cálculo de proximidade) e Status de Curadoria (`Verificado` ou `Pendente de revisão`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Com GPS autorizado e supermercado já cadastrado nas proximidades, usuários conseguem concluir o check-in e iniciar a compra em menos de 10 segundos (em no máximo 2 toques).
- **SC-002**: 100% dos preços registrados durante uma lista em compra (`003-shopping-list`) são vinculados exclusivamente ao supermercado confirmado no check-in ativo (e corretamente reassociados caso o usuário troque o supermercado antes de finalizar).
- **SC-003**: A obtenção de sugestões de supermercados próximos por GPS retorna resultados ordenados por distância em até 3 segundos sob condições normais de sinal móvel (e respeita o limite máximo de 5 segundos antes de liberar o fallback manual sem travar a interface).
- **SC-004**: 100% dos usuários que negarem permissão de GPS ou estiverem sem sinal de localização conseguem realizar check-in normalmente via favoritos, busca manual ou cadastro rápido sem qualquer bloqueio de fluxo.
- **SC-005**: Pelo menos 90% dos usuários conseguem realizar o check-in (via sugestão de GPS ou seleção manual) e confirmar que estão registrando preços no supermercado correto na primeira tentativa, usando apenas toque em telas de 320px a 375px.
- **SC-006**: 0% de rastreamento de localização em segundo plano após conclusão ou fechamento do fluxo de check-in e 0% de exposição de coordenadas pessoais do usuário para outros usuários.

## Assumptions

- **Alinhamento com `003-shopping-list`**: Esta especificação detalha e expande o mecanismo de check-in referenciado em `003-shopping-list`, adicionando o auxílio opcional de GPS para descoberta de supermercados próximos, captura de coordenadas no cadastro de novos estabelecimentos e histórico de check-ins, substituindo a premissa anterior de check-in apenas manual em `003-shopping-list`.
- **Raio e limiar de destaque por proximidade (v1)**: Adota-se raio padrão de busca de **2 km** para listar supermercados próximos e limiar de **150 m** (com precisão de GPS <= 300 m) para destacar a sugestão principal "Você parece estar aqui", sempre exigindo confirmação explícita do usuário.
- **Fonte inicial de supermercados próximos (v1)**: Na v1, as sugestões de proximidade utilizam os supermercados cadastrados na base do aplicativo que possuam coordenadas geográficas (alimentadas inicialmente por carga base e continuamente enriquecidas quando usuários cadastram novos supermercados com GPS ativo). O fluxo já prevê ponto extensível para futura integração com base externa de mapas/lugares caso desejado.
- **Privacidade e bateria**: O GPS é acionado exclusivamente sob demanda na tela de check-in (sem monitoramento contínuo em segundo plano); nem as coordenadas exatas nem o check-in em tempo real são publicados no perfil público ou no feed de seguidores (`002-user-social-profile`), protegendo a segurança física dos usuários.
- **Check-in não gera pontos extras (`004-points-ranking`)**: Alinhado a `004-points-ranking`, apenas o registro de preços válidos durante a compra gera pontos; o check-in em si define o supermercado da compra e habilita a elegibilidade de avaliação do estabelecimento (`005-supermarket-rating`).
- **Acesso autenticado**: Alinhado a `002-user-social-profile`, realizar check-in e consultar histórico pessoal de check-ins exigem sessão autenticada com e-mail verificado.
