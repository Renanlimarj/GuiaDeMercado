# Feature Specification: Perfil Social Simplificado, Supermercados Favoritos e Histórico de Ações

**Feature Branch**: `002-user-social-profile`

**Created**: 2026-12-24

**Status**: Draft

**Input**: User description: "Uma funcionalidade estilo rede social, mas bastante simplificado onde um usuário pode cadastrar seu perfil, seus supermercados favoritos e o usuário pode seguir outros usuários do sistema e visualizar o histórico de ações no aplicativo."

## Clarifications

### Session 2026-12-24

- Q: Quando um usuário configurar o perfil como privado, o que outros usuários (que ainda não o seguem) devem conseguir ver e como funcionará o ato de seguir esse perfil? → A: O perfil privado aparece na busca apenas com dados básicos (avatar, nome, `@handle` e bio); supermercados favoritos, listas de seguidores/seguindo e histórico de ações ficam ocultos para não seguidores até que o dono aprove manualmente uma solicitação de seguimento.
- Q: No acesso próprio pela plataforma com validação de token por e-mail (além da opção de entrar com o Google), como o usuário deve se cadastrar e fazer login? → A: Cadastro com e-mail e senha com validação obrigatória por token enviado ao e-mail (incluindo expiração, reenvio de token e recuperação de senha por token de e-mail), além da opção "Entrar com Google".
- Q: Como o sistema deve agir quando alguém entrar com o Google usando um e-mail que já possui conta cadastrada na plataforma (e quando for o primeiro acesso de um novo usuário via Google)? → A: Se o e-mail do Google já pertencer a uma conta verificada na plataforma, vincula automaticamente os dois métodos à mesma conta; em contas novas via Google, pré-preenche nome e foto e solicita apenas a definição do `@handle` único e da visibilidade inicial.
- Q: Qual deve ser a visibilidade padrão ao criar um perfil e o que deve acontecer com seguidores atuais e solicitações pendentes quando o usuário alternar entre Público e Privado? → A: Padrão inicial Público (alterável no cadastro ou depois); ao mudar para Privado, seguidores atuais são mantidos (apenas novos exigem aprovação); ao mudar para Público, solicitações pendentes são aprovadas automaticamente.
- Q: Um visitante que ainda não fez login deve conseguir visualizar perfis ou o catálogo no aplicativo, ou a autenticação deve ser obrigatória para acessar a área social? → A: Visitantes sem login podem apenas consultar o catálogo de produtos em modo leitura; toda a área social (busca e visualização de perfis, supermercados favoritos, seguir pessoas e feed/histórico de ações) e qualquer ação de escrita exigem login.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cadastrar e gerenciar o próprio perfil de usuário (Priority: P1)

Como usuário do Guia de Mercado, quero cadastrar e editar meu perfil (nome de exibição, `@handle` único, visibilidade pública ou privada, bio curta, cidade/bairro e foto de perfil opcional), para ter uma identidade reconhecível no aplicativo e controlar quem pode ver minhas informações e atividades.

**Why this priority**: O perfil é a identidade base da camada social. Sem um perfil cadastrado e identificável, não é possível associar supermercados favoritos, seguir ou ser seguido por outros usuários nem atribuir ações no histórico.

**Independent Test**: Pode ser testada integralmente criando um novo perfil em tela móvel com nome de exibição e `@handle` único, validando rejeição de `@handle` inválido ou já em uso, editando os dados posteriormente e verificando a exibição completa do perfil com contadores iniciais zerados.

**Acceptance Scenarios**:

1. **Given** que o usuário ainda não possui perfil cadastrado no aplicativo, **When** preenche nome de exibição (ex.: `Maria Silva`), `@handle` único (ex.: `mariasilva`), bio curta opcional, cidade/bairro opcional e confirma o salvamento, **Then** o sistema valida os dados, cria o perfil, exibe confirmação de sucesso e redireciona para a visualização do perfil criado.
2. **Given** que já existe um perfil com o `@handle` `mariasilva`, **When** outro usuário tenta cadastrar `MariaSilva` ou `mariasilva`, **Then** o sistema impede o cadastro duplicado (ignorando diferenças de maiúsculas e minúsculas), exibe mensagem clara associada ao campo de `@handle` e preserva os demais campos preenchidos.
3. **Given** que o usuário já possui perfil cadastrado, **When** acessa a edição do perfil, altera sua bio, cidade/bairro, visibilidade (`Público` ou `Privado`) ou foto de perfil (JPG, PNG ou WebP de até 5 MB) e salva, **Then** o sistema atualiza os dados, registra a data de atualização e aplica imediatamente a nova configuração de visibilidade.
4. **Given** que o usuário não envia foto de perfil ou a imagem falha ao carregar, **When** o perfil é exibido, **Then** o sistema exibe um avatar padrão legível com as iniciais do nome de exibição sem quebrar o layout móvel.
5. **Given** que ocorre queda de conexão durante a criação ou edição do perfil, **When** o usuário tenta salvar, **Then** o sistema preserva os dados preenchidos como rascunho local, informa a falha de comunicação e oferece botão de nova tentativa.

---

### User Story 2 - Cadastrar e gerenciar supermercados favoritos (Priority: P1)

Como usuário do Guia de Mercado, quero cadastrar, visualizar e remover meus supermercados favoritos no meu perfil, para manter acesso rápido aos locais onde costumo comprar e mostrar a outros usuários de quais supermercados acompanho novidades.

**Why this priority**: Os supermercados favoritos conectam a identidade social diretamente ao propósito central do Guia de Mercado, agregando contexto útil tanto para o próprio usuário quanto para quem o segue.

**Independent Test**: Pode ser testada adicionando supermercados favoritos a um perfil existente (selecionando um supermercado já conhecido ou cadastrando um novo nome com bairro/cidade), verificando o bloqueio de duplicatas e do limite máximo, removendo um favorito e confirmando que a lista aparece corretamente na tela do perfil.

**Acceptance Scenarios**:

1. **Given** que o usuário está no seu perfil ou na tela de supermercados favoritos, **When** adiciona um supermercado informando o nome (ex.: `Atacadão Marginal`), bairro/cidade opcional (ex.: `Pinheiros, São Paulo`) e rede opcional (ex.: `Atacadão`), **Then** o supermercado é incluído na lista de favoritos do usuário, aparece imediatamente no perfil e gera um registro correspondente no histórico de ações.
2. **Given** que o usuário tenta adicionar um supermercado que já consta em sua lista de favoritos (mesmo nome e mesma localidade, ignorando maiúsculas/minúsculas e acentos), **When** confirma a adição, **Then** o sistema evita duplicidade e informa claramente que o supermercado já está marcado como favorito.
3. **Given** que o usuário já possui 20 supermercados favoritos cadastrados, **When** tenta adicionar o 21º favorito, **Then** o sistema impede a inclusão e informa claramente que o limite de 20 supermercados favoritos foi atingido, orientando remover um existente antes de adicionar outro.
4. **Given** que o usuário decide remover um supermercado da sua lista de favoritos, **When** aciona remover e confirma a ação, **Then** o item é retirado da lista de favoritos com confirmação clara e sem afetar os demais favoritos.
5. **Given** que o usuário ainda não cadastrou nenhum supermercado favorito, **When** visualiza a seção de favoritos no próprio perfil, **Then** o sistema exibe um estado vazio orientativo com botão direto para adicionar o primeiro supermercado favorito.

---

### User Story 3 - Descobrir, seguir, aprovar solicitações e deixar de seguir outros usuários (Priority: P2)

Como usuário do Guia de Mercado, quero buscar outros usuários por nome ou `@handle`, visitar seus perfis respeitando a privacidade configurada, seguir perfis públicos diretamente ou solicitar seguimento em perfis privados (e aprovar/recusar solicitações recebidas no meu perfil privado), além de deixar de seguir ou remover seguidores, para controlar minhas conexões de forma simples e segura.

**Why this priority**: Cria o vínculo social simplificado com controle de privacidade que alimenta o acompanhamento de atividades de outros usuários, sem exigir recursos complexos como chat ou postagens livres.

**Independent Test**: Pode ser testada com perfis públicos e privados cadastrados, buscando usuários por nome ou `@handle`, validando que perfis privados ocultam favoritos, listas e histórico para não seguidores, solicitando seguimento, aprovando/recusando solicitações, seguindo/deixando de seguir e verificando a atualização consistente dos contadores.

**Acceptance Scenarios**:

1. **Given** que existem outros perfis cadastrados no sistema (públicos e privados), **When** o usuário digita parte do nome de exibição ou do `@handle` na busca de pessoas (sem sensibilidade a maiúsculas/minúsculas ou acentos), **Then** o sistema retorna os perfis compatíveis exibindo avatar, nome, `@handle`, indicação quando o perfil é privado e botão de ação adequado ("Seguir", "Solicitar", "Solicitado" ou "Seguindo").
2. **Given** que o usuário visualiza o perfil público de outro usuário que ainda não segue, **When** toca no botão "Seguir", **Then** o vínculo aprovado é criado imediatamente, o botão muda para "Seguindo", os contadores de "Seguindo" e "Seguidores" são incrementados e a ação é registrada no histórico.
3. **Given** que o usuário visualiza um perfil **privado** que ainda não segue, **When** abre esse perfil, **Then** vê apenas avatar, nome de exibição, `@handle`, bio curta, contadores básicos e aviso de perfil privado — mantendo supermercados favoritos, listas de seguidores/seguindo e histórico de ações ocultos — e, ao tocar em "Solicitar", cria uma solicitação pendente (botão muda para "Solicitado", podendo cancelar a solicitação em um toque).
4. **Given** que o dono de um perfil privado possui solicitações de seguimento pendentes, **When** acessa sua lista de solicitações e toca em "Aceitar" ou "Recusar", **Then** ao aceitar o solicitante passa a ser seguidor aprovado (liberando acesso aos favoritos, listas e histórico e incrementando os contadores); ao recusar, a solicitação pendente é removida sem criar vínculo.
5. **Given** que o usuário já segue outro perfil, **When** toca no botão "Seguindo" para deixar de seguir, **Then** o vínculo é encerrado imediatamente com feedback visual claro, o botão volta para "Seguir" (ou "Solicitar" se o perfil for privado) e os contadores são atualizados.
6. **Given** que o usuário acessa a aba ou tela de "Seguindo" ou "Seguidores" de um perfil ao qual tem permissão de acesso (próprio perfil, perfil público ou perfil privado que segue), **When** a lista é carregada, **Then** são exibidos os respectivos usuários com acesso direto aos seus perfis (e opção de remover seguidor na própria lista de seguidores) ou um estado vazio orientativo.
7. **Given** que o usuário visualiza o próprio perfil, **When** a tela é exibida, **Then** não é exibido botão para seguir a si mesmo, garantindo que um usuário não possa criar auto-seguimento.

---

### User Story 4 - Visualizar histórico de ações no aplicativo e feed de quem segue (Priority: P2)

Como usuário do Guia de Mercado, quero visualizar meu próprio histórico de ações no aplicativo, o histórico de ações no perfil de outros usuários e um feed cronológico simplificado com as atividades recentes das pessoas que sigo, para acompanhar facilmente novidades como produtos cadastrados/atualizados, supermercados favoritados e conexões recentes.

**Why this priority**: Completa a proposta da rede social simplificada entregando transparência e descoberta contínua do que os usuários acompanhados estão fazendo no aplicativo.

**Independent Test**: Pode ser testada executando ações rastreáveis (cadastrar/editar produto, adicionar supermercado favorito, seguir usuário) e verificando que elas aparecem em ordem cronológica reversa no histórico do próprio perfil, no perfil visualizado por terceiros e no feed de atividades de quem segue esse usuário, com paginação e filtro por tipo de ação.

**Acceptance Scenarios**:

1. **Given** que um usuário realizou ações no aplicativo (como cadastrar ou editar um produto, adicionar um supermercado favorito ou seguir outro usuário), **When** ele próprio ou outro usuário autorizado (qualquer usuário se o perfil for público, ou um seguidor aprovado se o perfil for privado) abre seu perfil na seção "Histórico de ações", **Then** as ações são listadas da mais recente para a mais antiga, mostrando claramente o tipo de ação, o item relacionado (ex.: nome e EAN do produto ou nome do supermercado) e a data/hora relativa.
2. **Given** que o usuário possui vínculos aprovados com um ou mais usuários que realizaram ações recentemente, **When** acessa o feed de atividades, **Then** visualiza em ordem cronológica reversa as ações recentes dos usuários seguidos (excluindo solicitações ainda pendentes), exibindo quem realizou a ação (avatar, nome e `@handle`), resumo legível da ação e quando ocorreu.
3. **Given** que o usuário está no feed de atividades ou em um histórico de perfil com muitas entradas, **When** filtra por tipo de ação (ex.: Todos, Produtos, Supermercados Favoritos, Conexões) ou rola até o fim dos itens carregados para carregar mais, **Then** o sistema exibe apenas os registros compatíveis com o filtro e carrega blocos adicionais sem perder a posição de leitura.
4. **Given** que o usuário toca em um item do histórico cujo alvo ainda existe no aplicativo (como um produto cadastrado ou um perfil seguido), **When** aciona o item, **Then** o sistema navega diretamente para os detalhes do item relacionado; caso o item relacionado tenha sido excluído posteriormente, exibe aviso claro sem gerar erro de tela.
5. **Given** que o usuário ainda não segue ninguém ou nenhum usuário seguido possui ações registradas, **When** abre o feed de atividades, **Then** o sistema apresenta um estado vazio orientativo com atalho direto para buscar pessoas para seguir.

---

### User Story 5 - Criar conta, confirmar e-mail por token e autenticar-se (e-mail/senha ou Google) (Priority: P1)

Como usuário do Guia de Mercado, quero criar minha conta com e-mail e senha confirmando meu endereço por um token enviado por e-mail, ou entrar diretamente com minha conta Google (além de poder recuperar minha senha por token de e-mail e encerrar sessão), para acessar meu perfil e minhas conexões com segurança.

**Why this priority**: É a porta de entrada obrigatória para identificar com segurança cada usuário dono de perfil, proteger configurações de privacidade e impedir acessos indevidos.

**Independent Test**: Pode ser testada executando o fluxo completo de cadastro com e-mail e senha, bloqueando acesso antes da validação do token, validando o token válido (e testando token inválido/expirado e reenvio), realizando login/logout, recuperando senha via token de e-mail e autenticando-se via Google.

**Acceptance Scenarios**:

1. **Given** que um novo usuário acessa a tela de cadastro em dispositivo móvel, **When** informa um e-mail válido ainda não registrado e uma senha que atende aos critérios mínimos de segurança, **Then** o sistema cria a conta em estado pendente de verificação, envia um token temporário de uso único para o e-mail informado e apresenta a tela para confirmação do token.
2. **Given** que o usuário recebeu o token de verificação por e-mail dentro do prazo de validade, **When** informa ou aciona o token válido, **Then** o sistema ativa a conta, invalida o token utilizado, autentica o usuário e o direciona para completar seu perfil (caso ainda não tenha `@handle` e dados iniciais).
3. **Given** que o usuário tenta fazer login com e-mail e senha de uma conta cujo e-mail ainda não foi verificado, **When** submete o login, **Then** o sistema bloqueia a entrada, informa que a confirmação de e-mail está pendente e oferece opção direta para reenviar um novo token.
4. **Given** que o usuário esqueceu sua senha, **When** solicita recuperação informando seu e-mail cadastrado, recebe um token temporário por e-mail e define uma nova senha válida, **Then** o sistema atualiza a senha, invalida o token utilizado e permite entrar com a nova senha.
5. **Given** que um novo usuário escolhe "Entrar com Google" na tela de acesso, **When** conclui a autenticação na sua conta Google pela primeira vez, **Then** o sistema cria a conta com e-mail verificado, pré-preenche o nome de exibição e a foto obtidos do Google e solicita apenas a escolha do `@handle` único e da visibilidade inicial (`Público` ou `Privado`) antes de concluir o acesso.
6. **Given** que já existe uma conta verificada na plataforma com o e-mail `maria@exemplo.com`, **When** o usuário escolhe "Entrar com Google" usando esse mesmo e-mail, **Then** o sistema vincula automaticamente o método Google à conta existente sem criar duplicidade e autentica o usuário diretamente em seu perfil já cadastrado.
7. **Given** que o usuário autenticado decide sair do aplicativo, **When** aciona "Sair da conta", **Then** o sistema encerra a sessão atual e retorna à tela de acesso.
8. **Given** que um visitante não autenticado navega pelo aplicativo, **When** acessa a consulta do catálogo de produtos, **Then** consegue visualizar e pesquisar produtos em modo leitura normalmente; porém, **When** tenta acessar qualquer tela da área social (perfis, busca de pessoas, favoritos, feed/histórico) ou qualquer ação de cadastro/edição, **Then** o sistema direciona o visitante para a tela de login/cadastro e o retorna ao destino desejado após a autenticação.

---

### Edge Cases

- **Formatação e unicidade do `@handle`**: Espaços ou `@` digitados no início do `@handle` devem ser removidos/normalizados na entrada; apenas letras minúsculas sem acento (`a-z`), números (`0-9`), ponto (`.`) e sublinhado (`_`) são permitidos, sem começar ou terminar com ponto e sem pontos consecutivos; a unicidade ignora maiúsculas/minúsculas.
- **Tentativa de seguir a si mesmo ou seguir duas vezes o mesmo usuário**: O sistema deve bloquear auto-seguimento e tratar tentativas repetidas de seguir (ou solicitar seguimento de) o mesmo perfil de forma segura, sem duplicar registros nem inflar contadores.
- **Acesso direto a conteúdo restrito de perfil privado por não seguidor**: Se um usuário não aprovado tentar abrir diretamente o histórico de ações, supermercados favoritos ou listas de seguidores/seguindo de um perfil privado, o sistema deve impedir a exposição desses dados e apresentar o estado de perfil privado com opção de solicitar seguimento.
- **Cancelamento ou recusa de solicitação de seguimento**: Se um solicitante cancelar sua solicitação pendente ou se o dono do perfil privado recusá-la, o registro pendente deve ser removido sem incrementar contadores, permitindo nova solicitação futura se desejado.
- **Alternância de visibilidade com seguidores ou solicitações existentes**: Ao mudar o perfil de `Público` para `Privado`, todos os seguidores já aprovados permanecem seguindo normalmente (podendo ser removidos individualmente se desejado); ao mudar de `Privado` para `Público`, todas as solicitações pendentes são aprovadas automaticamente e os contadores são atualizados de forma consistente.
- **Alteração simultânea de seguir/deixar de seguir ou toques rápidos repetidos**: O botão de seguir deve prevenir cliques duplicados em sequência rápida enquanto a ação é confirmada, mantendo o estado final consistente com os contadores.
- **Exclusão de item referenciado no histórico de ações**: Se um produto cadastrado ou supermercado favorito for removido posteriormente, a entrada histórica permanece legível exibindo o nome registrado no momento da ação com indicação de que o item não está mais disponível para abertura.
- **Foto de perfil inválida ou falha ao carregar**: Arquivos fora dos formatos aceitos (JPG, PNG, WebP) ou acima de 5 MB devem ser rejeitados com mensagem clara sem perder os outros dados do formulário; se uma foto salva falhar ao carregar, exibe-se o avatar padrão com iniciais.
- **Textos compostos apenas por espaços ou com espaços excedentes**: Espaços extras no início/fim de nome de exibição, bio, cidade/bairro e nome de supermercado devem ser removidos automaticamente; campos obrigatórios compostos apenas por espaços devem ser rejeitados.
- **Busca de usuários sem resultados ou com acentos/maiúsculas**: Buscas como `joao` devem encontrar `João Pedro`; buscas sem correspondência devem exibir estado vazio claro sem mensagem técnica de erro.
- **Conectividade instável ou ausente em dispositivo móvel**: Leituras de perfil, listas e feed devem exibir estado de erro claro com botão de nova tentativa quando sem sinal; edições de perfil e cadastro de favorito devem preservar rascunhos locais até confirmação de envio ou descarte explícito.
- **Token de verificação ou recuperação expirado, inválido ou reutilizado**: Se o usuário informar um token expirado (após 15 minutos), incorreto ou já usado, o sistema deve rejeitá-lo com mensagem clara e oferecer reenvio imediato de um novo token (invalidando o anterior), respeitando intervalo mínimo entre reenvios para prevenir abuso.
- **Cancelamento ou falha na autenticação com Google**: Se o usuário cancelar o fluxo do Google ou ocorrer falha temporária com o provedor, o sistema deve retornar suavemente à tela de acesso com mensagem clara e permitir tentar novamente ou usar e-mail e senha.
- **E-mail do Google coincidente com cadastro pendente não verificado**: Se houver um cadastro anterior com o mesmo e-mail ainda não confirmado por token, a autenticação via Google deve invalidar a senha pendente não verificada e concluir o acesso com segurança apenas pelo método Google (evitando risco de acesso por terceiros que tenham iniciado cadastro sem confirmar o e-mail).
- **Múltiplas tentativas incorretas de login ou reenvio excessivo de tokens**: O sistema deve limitar tentativas repetidas de senha/token e reenvios consecutivos em curto intervalo, exibindo mensagem amigável orientando aguardar antes de tentar novamente.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST permitir que cada usuário cadastre e edite seu próprio perfil contendo:
  - **Nome de exibição** (obrigatório, 2 a 80 caracteres);
  - **Nome de usuário / `@handle`** (obrigatório, único no sistema sem diferenciação de maiúsculas/minúsculas, 3 a 30 caracteres compostos por `a-z`, `0-9`, `.` e `_`, sem ponto no início, no fim ou consecutivo);
  - **Bio curta** (opcional, até 160 caracteres);
  - **Cidade / Bairro** (opcional, até 80 caracteres);
  - **Foto de perfil** (opcional, JPG, PNG ou WebP, tamanho máximo de 5 MB, com fallback automático para avatar com iniciais);
  - **Visibilidade do perfil** (obrigatório: `Público` ou `Privado`, padrão inicial `Público`, alterável no cadastro ou a qualquer momento pelo próprio usuário).
- **FR-002**: O sistema MUST garantir unicidade absoluta do `@handle` entre todos os usuários cadastrados e impedir alterações que colidam com um `@handle` já utilizado por outro usuário.
- **FR-003**: O sistema MUST exibir automaticamente no perfil os contadores atualizados de **Seguidores**, **Seguindo** e **Supermercados Favoritos**, além da data de criação do perfil.
- **FR-004**: O sistema MUST permitir que o usuário adicione, visualize e remova **supermercados favoritos** em seu perfil, registrando para cada favorito:
  - **Nome do supermercado** (obrigatório, 2 a 100 caracteres);
  - **Bairro / Cidade** (opcional, até 80 caracteres);
  - **Rede / Bandeira** (opcional, até 60 caracteres).
- **FR-005**: O sistema MUST impedir a inclusão de supermercados favoritos duplicados na lista do mesmo usuário (comparando nome e localidade sem sensibilidade a maiúsculas/minúsculas e acentos) e limitar a lista a no máximo **20 supermercados favoritos** por usuário.
- **FR-006**: O sistema MUST permitir que o usuário busque outros usuários cadastrados por trechos do nome de exibição ou do `@handle` (ignorando maiúsculas/minúsculas e acentuação) e abra seus perfis respeitando as regras de visibilidade (`Público` ou `Privado`).
- **FR-007**: O sistema MUST permitir que o usuário **siga** perfis públicos diretamente, **solicite para seguir** perfis privados (com opção de cancelar a solicitação pendente), **deixe de seguir** qualquer perfil já seguido e **remova seguidores** da sua própria lista, bloqueando auto-seguimento e duplicidade de vínculos e mantendo os contadores consistentes.
- **FR-008**: O sistema MUST permitir consultar as listas de **Seguindo** e **Seguidores** de perfis autorizados (próprio perfil, perfis públicos ou perfis privados nos quais o usuário é seguidor aprovado), com navegação direta para o perfil de cada usuário listado e ação rápida para seguir/solicitar/deixar de seguir.
- **FR-009**: O sistema MUST registrar automaticamente no **histórico de ações** do usuário os eventos relevantes realizados no aplicativo, abrangendo na v1:
  - Cadastro de produto no catálogo (registrando nome e EAN do produto);
  - Edição, desativação ou reativação de produto no catálogo (registrando nome e EAN);
  - Adição de supermercado favorito (registrando nome e localidade do supermercado);
  - Início de seguimento de outro usuário (registrando nome e `@handle` do usuário seguido).
- **FR-010**: O modelo de histórico de ações MUST ser extensível para incorporar eventos de futuras funcionalidades do aplicativo (como registros de preço ou listas de compras) sem exigir alteração na estrutura de exibição da linha do tempo.
- **FR-011**: O sistema MUST exibir o histórico de ações em ordem cronológica reversa (mais recente primeiro) respeitando a visibilidade do perfil em dois contextos:
  - No perfil de cada usuário (sempre visível para o próprio dono, visível a todos se o perfil for `Público`, e visível apenas para seguidores aprovados se o perfil for `Privado`);
  - No **Feed de Atividades** do usuário atual, agregando apenas as ações recentes dos usuários com vínculo de seguimento aprovado.
- **FR-012**: O sistema MUST suportar carregamento paginado (incremental) e filtro por categoria de ação (`Todos`, `Produtos`, `Supermercados Favoritos`, `Conexões`) no histórico de ações e no feed de atividades.
- **FR-013**: Ao tocar em uma entrada do histórico cujo item relacionado (produto ou perfil) ainda esteja disponível, o sistema MUST direcionar o usuário para os detalhes do respectivo item; caso o item não esteja mais disponível, MUST manter a entrada legível informando a indisponibilidade sem gerar falha.
- **FR-014**: O sistema MUST apresentar em todos os fluxos (perfil, edição, supermercados favoritos, busca de usuários, listas de seguidores/seguindo e feed/histórico de ações) estados consistentes e acessíveis de carregamento, estado vazio, erro com ação de recuperação e confirmação de sucesso.
- **FR-015**: O sistema MUST funcionar prioritariamente em dispositivos móveis (a partir de 320px de largura), sem rolagem horizontal, com alvos de toque de no mínimo 44x44px, navegação completa por teclado e conformidade com critérios de acessibilidade WCAG 2.1 nível AA.
- **FR-016**: O sistema MUST prevenir envios duplicados durante salvamentos ou alternâncias de seguir/deixar de seguir e preservar automaticamente como rascunho local no dispositivo os dados não salvos de formulários de perfil e supermercados favoritos em caso de erro de validação ou queda temporária de rede.
- **FR-017**: Para perfis configurados como **Privados**, o sistema MUST exibir a não seguidores apenas os dados básicos de identificação (avatar, nome de exibição, `@handle`, bio curta e contadores básicos), ocultando supermercados favoritos, listas de seguidores/seguindo e histórico de ações até aprovação manual da solicitação de seguimento pelo dono do perfil, além de disponibilizar ao dono uma visualização para aceitar ou recusar solicitações pendentes; ao alternar de `Público` para `Privado`, o sistema MUST manter seguidores já aprovados (exigindo aprovação apenas para novos), e ao alternar de `Privado` para `Público`, MUST aprovar automaticamente todas as solicitações pendentes atualizando os contadores.
- **FR-018**: O sistema MUST permitir cadastro próprio na plataforma com e-mail único válido e senha (mínimo de 8 caracteres contendo ao menos uma letra e um número), enviando automaticamente um token de verificação de uso único com expiração de 15 minutos para o e-mail informado e bloqueando o acesso às funcionalidades autenticadas até a confirmação do e-mail.
- **FR-019**: O sistema MUST permitir reenvio de token de verificação (invalidando tokens anteriores e respeitando intervalo mínimo de 60 segundos entre envios), login com e-mail verificado e senha, encerramento de sessão (logout) e recuperação de senha por meio de token temporário de uso único enviado por e-mail (expiração de 15 minutos).
- **FR-020**: O sistema MUST oferecer autenticação integrada com **Google** ("Entrar com Google"), vinculando automaticamente o método Google quando o e-mail verificado já corresponder a uma conta verificada existente na plataforma; para novas contas via Google, MUST pré-preencher nome de exibição e foto de perfil e solicitar apenas a definição do `@handle` único e da visibilidade inicial (`Público` ou `Privado`), protegendo todas as operações autenticadas por sessão válida.
- **FR-021**: O sistema MUST permitir que visitantes não autenticados apenas consultem o catálogo de produtos em modo leitura, exigindo sessão autenticada e e-mail verificado para acessar qualquer tela ou ação da área social (perfis públicos ou privados, busca de usuários, supermercados favoritos, conexões, solicitações de seguimento, histórico de ações e feed) bem como qualquer ação de escrita no aplicativo, redirecionando visitantes não autenticados para a tela de acesso com retorno ao destino original após o login.

### Key Entities *(include if feature involves data)*

- **Conta de Usuário (User Account)**: Representa a identidade de acesso autenticada vinculada a um Perfil de Usuário.
  - Atributos principais: Identificador interno, E-mail (normalizado e único), Métodos de Autenticação Vinculados (E-mail/Senha e/ou Google), Status de Verificação de E-mail (`Pendente` ou `Verificado`), Data de Criação e Data do Último Acesso.
- **Token de Verificação (Verification Token)**: Representa um código/token temporário de uso único enviado por e-mail para ativação de conta ou recuperação de senha.
  - Atributos principais: Conta vinculada, Finalidade (`Verificação de E-mail` ou `Recuperação de Senha`), Prazo de Expiração e Status (`Ativo`, `Utilizado` ou `Invalidado`).
- **Perfil de Usuário (User Profile)**: Representa a identidade social simplificada de um participante do Guia de Mercado.
  - Atributos principais: Identificador interno, Nome de Exibição, `@handle` (único), Visibilidade (`Público` ou `Privado`), Bio Curta (opcional), Cidade/Bairro (opcional), Foto de Perfil (opcional), Data de Criação e Data da Última Atualização.
- **Supermercado Favorito (Favorite Supermarket)**: Representa um supermercado associado ao perfil de um usuário como local de preferência.
  - Atributos principais: Identificador, Usuário proprietário, Nome do Supermercado, Bairro/Cidade (opcional), Rede/Bandeira (opcional) e Data de Adição.
- **Vínculo de Seguimento (Follow Relationship)**: Representa a relação direcional única em que um usuário (seguidor) solicita acompanhar ou acompanha outro usuário (seguido).
  - Atributos principais: Usuário Seguidor, Usuário Seguido (diferente do seguidor), Status (`Aprovado` ou `Pendente`), Data da Solicitação e Data de Aprovação.
- **Registro de Histórico de Ação (Activity Entry)**: Representa um evento imutável e cronológico de uma ação relevante executada por um usuário no aplicativo.
  - Atributos principais: Identificador, Usuário Autor, Tipo de Ação (categoria e evento específico), Resumo/Metadados do Alvo (como nome e identificador do produto, supermercado ou usuário alvo) e Data/Hora da Ocorrência.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Usuários conseguem criar seu perfil completo e adicionar pelo menos um supermercado favorito em um dispositivo móvel em menos de 60 segundos.
- **SC-002**: 100% das tentativas de uso de `@handle` duplicado/inválido, auto-seguimento, vínculo de seguimento duplicado ou inclusão de supermercado favorito repetido/acima do limite são impedidas com feedback claro ao usuário.
- **SC-003**: A busca de outros usuários, o carregamento de um perfil público e o carregamento inicial do feed de atividades retornam em menos de 1 segundo de tempo de resposta percebido para bases com até 10.000 perfis e 100.000 registros de histórico sob condições típicas de rede móvel.
- **SC-004**: Interações locais (tocar em Seguir/Seguindo, aplicar filtro no histórico, validar campos do perfil) entregam feedback visual imediato em menos de 100 milissegundos, e a tela inicial de perfil/feed carrega em até 2,5 segundos em dispositivos móveis intermediários sem deslocamentos inesperados de layout.
- **SC-005**: Pelo menos 90% dos usuários conseguem criar seu perfil, adicionar um supermercado favorito, encontrar e seguir outro usuário e visualizar o histórico de ações na primeira tentativa sem instruções externas, usando apenas toque em telas de 320px a 375px.
- **SC-006**: 100% das ações rastreáveis realizadas por um usuário (cadastro/edição de produto, favorito e seguimento) aparecem refletidas no histórico de ações do perfil e no feed dos seus seguidores em até 5 segundos após a conclusão da ação.
- **SC-007**: 0% de perda de dados preenchidos nos formulários de perfil ou supermercado favorito em caso de erro de validação ou queda momentânea de conexão durante o envio.
- **SC-008**: Usuários conseguem concluir o cadastro com validação de token por e-mail ou a entrada via Google em menos de 60 segundos em dispositivo móvel, com 100% de bloqueio de acesso a contas não verificadas e de rejeição de tokens expirados ou reutilizados.

## Assumptions

- **Modelo de visibilidade (v1)**: Usuários podem escolher entre perfil **Público** ou **Privado**. Perfis privados permanecem encontráveis na busca com dados básicos (avatar, nome, `@handle` e bio) e protegem favoritos, listas e histórico mediante aprovação manual de solicitações de seguimento. Bloqueio de usuários e moderação avançada ficam fora do escopo da v1.
- **Escopo estritamente simplificado de rede social (v1)**: Para manter a experiência leve e focada em supermercados, recursos típicos de redes sociais complexas — como postagens livres com texto/fotos, curtidas/reações, comentários, mensagens diretas (chat), stories e notificações push em tempo real — estão explicitamente fora do escopo desta versão.
- **Autenticação e acesso (v1)**: A autenticação integra esta especificação por meio de dois métodos: cadastro próprio com e-mail e senha validado obrigatoriamente por token temporário de e-mail (incluindo recuperação de senha por token) e entrada integrada com Google. Visitantes sem login têm acesso apenas à consulta em modo leitura do catálogo de produtos; toda a camada social e ações de escrita exigem sessão autenticada. Outros provedores sociais (Apple, Facebook etc.) e autenticação em dois fatores (2FA) ficam fora do escopo da v1.
- **Cadastro de supermercados favoritos sem módulo mestre prévio**: Como o aplicativo ainda não possui um cadastro mestre independente de estabelecimentos/supermercados com geolocalização, o usuário informa nome, bairro/cidade e rede do seu supermercado favorito (podendo reutilizar sugestões já cadastradas por outros usuários quando disponíveis). Quando um módulo dedicado de supermercados existir no futuro, os favoritos poderão ser vinculados a ele sem alterar o fluxo do usuário.
- **Conectividade e persistência (v1)**: Seguindo o padrão adotado no aplicativo, perfis, vínculos de seguimento e histórico operam sobre a base online centralizada para manter contadores e feeds consistentes entre usuários, preservando rascunhos locais de formulários no dispositivo em caso de sinal instável no supermercado.
- **Idioma e localização**: Toda a interface, mensagens de histórico (ex.: "cadastrou o produto...", "favoritou o supermercado...", "começou a seguir...") e formatação de datas/tempos relativos seguem Português do Brasil.
- **Ações de remoção no histórico público**: Exclusões permanentes de produtos, remoção de supermercados favoritos e deixar de seguir outro usuário não são exibidas como eventos públicos no histórico/feed de seguidores (para manter a linha do tempo relevante e sem ruído), enquanto adições e atualizações relevantes permanecem registradas.
