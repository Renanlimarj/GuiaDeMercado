# Feature Specification: Autenticação Exclusiva com Conta Google

**Feature Branch**: `011-google-auth`

**Created**: 2026-12-26

**Status**: Draft

**Input**: User description: "Vamos implementar a autenticação via google na aplicação"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Entrar ou criar conta rapidamente com o Google (Priority: P1)

Como visitante ou usuário do Guia de Supermercados em um smartphone ou computador, quero entrar ou criar minha conta usando exclusivamente minha conta do Google com um único toque, sem precisar criar senha nem confirmar código por e-mail, para começar a usar minhas listas de compras e registrar preços imediatamente.

**Why this priority**: É a única porta de entrada autenticada do sistema (conforme a Constituição do projeto). Sem o acesso com o Google funcionando de ponta a ponta, o usuário não consegue salvar listas, registrar preços ou acompanhar sua inflação pessoal.

**Independent Test**: Pode ser testada abrindo a tela de entrada sem sessão ativa, acionando **"Continuar com o Google"**, concluindo a autorização com uma conta Google (nova ou já existente) e confirmando que o sistema cria ou recupera a conta automaticamente e direciona para **Minhas listas** (ou para a configuração inicial do perfil caso seja o primeiro acesso).

**Acceptance Scenarios**:

1. **Given** que um visitante sem conta acessa a tela de entrada em um smartphone (`320px` a `375px`) ou computador, **When** toca em **"Continuar com o Google"** e autoriza o acesso com sua conta Google pela primeira vez, **Then** o sistema cria sua conta automaticamente (sem exigir senha nem envio de e-mail de confirmação), inicializa seu perfil básico com nome e foto pública do Google (quando disponível) e o direciona para a área autenticada (**Minhas listas**), com opção acessível para ajustar seu identificador e preferências de privacidade.
2. **Given** que um usuário já cadastrado retorna em outro dispositivo ou após encerrar a sessão, **When** toca em **"Continuar com o Google"** e seleciona a mesma conta Google, **Then** o sistema reconhece sua conta existente, restaura suas listas, favoritos e histórico e o direciona diretamente para **Minhas listas** sem criar conta duplicada.
3. **Given** que um usuário já está com sessão ativa, **When** acessa a página inicial principal (`/`), **Then** é redirecionado automaticamente para **Minhas listas** sem precisar entrar novamente.

---

### User Story 2 - Proteger áreas privadas, preservar destino e encerrar sessão (Priority: P1)

Como usuário do Guia de Supermercados, quero que minhas áreas pessoais fiquem protegidas contra acessos não autenticados, que o sistema me leve de volta à página que eu tentava abrir após entrar com o Google e que eu possa encerrar minha sessão com segurança a qualquer momento.

**Why this priority**: Garante segurança e continuidade de navegação (evitando que o usuário perca o contexto ao tentar abrir um link direto protegido ou ao sair de um aparelho compartilhado).

**Independent Test**: Pode ser testada tentando abrir uma área privada sem sessão ativa (verificando o redirecionamento para a entrada e o retorno ao destino após entrar), além de acionar **"Sair"** na área do perfil e confirmar que a sessão é encerrada.

**Acceptance Scenarios**:

1. **Given** que um visitante não autenticado tenta acessar diretamente uma funcionalidade exclusiva para usuários conectados (como suas listas de compras, leitura de cupom fiscal ou edição de perfil), **When** o sistema identifica a ausência de sessão, **Then** redireciona para a tela de entrada preservando o endereço desejado e, após o usuário concluir o acesso com o Google, retorna automaticamente para aquela página.
2. **Given** que o usuário está conectado ao aplicativo, **When** aciona **"Sair"** na área de perfil, **Then** sua sessão é encerrada com segurança, dados locais sensíveis de sessão são limpos e o usuário é levado para a tela pública inicial ou de entrada.

---

### User Story 3 - Recuperar-se com clareza em cancelamentos ou falhas de acesso (Priority: P2)

Como pessoa tentando entrar com o Google no celular, quero receber mensagens claras e amigáveis em Português do Brasil caso eu cancele a seleção da conta, negue permissões ou ocorra uma falha momentânea de conexão, para tentar novamente sem confusão nem telas travadas.

**Why this priority**: Autenticações externas frequentemente sofrem cancelamento pelo botão "Voltar" do celular ou oscilações de rede em supermercados; sem feedback claro, o usuário abandona o aplicativo.

**Independent Test**: Pode ser testada cancelando o fluxo na janela do Google, simulando erro de retorno ou ausência de configuração do provedor e verificando se a tela de entrada exibe aviso claro em português e mantém o botão pronto para nova tentativa.

**Acceptance Scenarios**:

1. **Given** que o visitante iniciou o acesso com o Google, **When** cancela a autorização ou fecha a janela antes de concluir, **Then** retorna à tela de entrada sem mensagem técnica nem erro bloqueante, vendo um aviso simples em português e podendo tocar novamente em **"Continuar com o Google"**.
2. **Given** que ocorre falha de comunicação durante a validação do acesso, **When** o usuário retorna ao aplicativo, **Then** vê uma mensagem clara (*"Não foi possível concluir seu acesso com o Google agora. Tente novamente em instantes."*) e pode tentar novamente com 1 toque ou seguir para as consultas abertas sem cadastro.

---

### User Story 4 - Usar a tela de entrada seguindo o Design System e acessibilidade (Priority: P2)

Como visitante acessando a tela de entrada em qualquer dispositivo, quero encontrar uma interface limpa, 100% em Português do Brasil, em Modo Claro, com toques confortáveis e atalhos para conhecer produtos e a inflação geral mesmo sem criar conta.

**Why this priority**: Assegura conformidade integral com a voz da marca *Mercado de Bairro*, acessibilidade WCAG 2.1 AA e coerência visual com a página inicial já validada.

**Independent Test**: Pode ser testada auditando a tela de entrada em larguras de `320px` até desktop, verificando Modo Claro exclusivo, 0 termos em inglês, alvos de toque `>= 44×44px` e navegação por teclado.

**Acceptance Scenarios**:

1. **Given** que um visitante abre a tela de entrada em tela de `320px` (mesmo com modo escuro ativo no sistema operacional), **When** interage com os botões e links disponíveis, **Then** toda a tela permanece em Modo Claro, 100% em Português do Brasil (zero termos em inglês e nenhum formulário de e-mail/senha), sem rolagem horizontal e com área de toque mínima de `44×44px` em todos os controles.
2. **Given** que o visitante prefere explorar antes de conectar sua conta Google, **When** toca em **"Explorar produtos sem conta"** ou **"Ver inflação geral"**, **Then** acessa diretamente essas áreas públicas em modo leitura.

---

### Edge Cases

- **Primeiro acesso com nome ausente ou muito longo na conta Google**: Se a conta Google não fornecer nome completo ou tiver mais de 80 caracteres, o sistema gera um nome de exibição e um `@identificador` único válidos automaticamente para não bloquear a entrada, permitindo edição posterior no perfil.
- **Colisão de identificador (`@identificador`) no primeiro acesso**: Caso o identificador sugerido a partir da conta Google já esteja em uso por outro usuário, o sistema acrescenta sufixo numérico único automaticamente de forma transparente.
- **Redirecionamento pós-acesso para endereço externo malicioso**: Qualquer parâmetro de retorno informado na URL deve ser validado para aceitar apenas caminhos internos do próprio aplicativo; endereços externos são ignorados e direcionados para **Minhas listas**.
- **Usuário já autenticado acessando a tela de entrada (`/entrar`)**: Deve ser redirecionado automaticamente para **Minhas listas** sem exibir o botão de login novamente.
- **Permissão de administrador**: Contas administrativas continuam usando o mesmo acesso via Google, com privilégio atribuído exclusivamente pelo sistema no lado servidor (nunca editável pelo usuário).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST disponibilizar autenticação de usuários finais **exclusivamente por meio de conta Google**, sendo proibido exibir formulários de cadastro por e-mail/senha, recuperação de senha ou envio de e-mails de verificação (zero dependência de servidor SMTP, conforme Constituição v1.4.0).
- **FR-002**: Ao concluir o primeiro acesso com uma conta Google, o sistema MUST criar automaticamente a conta e um perfil inicial válido (`display_name` entre 2 e 80 caracteres e `@identificador` único em minúsculas), aproveitando nome e foto pública fornecidos pelo Google quando disponíveis.
- **FR-003**: Em acessos subsequentes com a mesma conta Google, o sistema MUST reconhecer o usuário existente sem duplicar perfil ou dados e restaurar sua sessão ativa de forma segura e persistente entre recarregamentos.
- **FR-004**: O sistema MUST proteger rotas e ações privadas contra visitantes não autenticados, redirecionando para a tela de entrada com preservação do caminho de retorno interno desejado (rejeitando redirecionamentos externos), e MUST redirecionar usuários já autenticados que acessem `/` ou a tela de entrada diretamente para **Minhas listas**.
- **FR-005**: O sistema MUST oferecer uma ação explícita de **"Sair"** para usuários autenticados, encerrando a sessão no servidor e no navegador e redirecionando para a área pública.
- **FR-006**: A tela de entrada MUST tratar cancelamentos, permissões negadas e falhas de conexão com mensagens claras e acolhedoras em Português do Brasil, mantendo a opção de nova tentativa e os atalhos de consulta aberta (**Explorar produtos sem conta** e **Ver inflação geral**).
- **FR-007**: Toda a experiência de autenticação MUST cumprir o Design System (`docs/design-system.md`): mobile-first (`>= 320px` sem rolagem horizontal), Modo Claro exclusivo, 100% Português do Brasil (zero termos em inglês), tipografia **Plus Jakarta Sans**, alvos de toque `>= 44×44px`, navegação por teclado e conformidade WCAG 2.1 nível AA.

### Key Entities *(include if feature involves data)*

- **Sessão Autenticada**: Estado ativo da conta conectada via Google (identificador do usuário, papel administrativo atribuído apenas pelo sistema, validade de sessão e renovação transparente).
- **Perfil Inicial do Usuário**: Registro vinculado automaticamente no primeiro acesso com Google, contendo identificador único (`@identificador`), nome de exibição, foto opcional e visibilidade padrão pública (editáveis depois pelo usuário em seu perfil).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 95% dos novos usuários conseguem criar conta e acessar **Minhas listas** usando apenas o botão do Google em menos de **20 segundos**, sem preenchimento manual de formulários nem etapas de confirmação por e-mail.
- **SC-002**: 100% das tentativas de acesso não autenticado a áreas privadas redirecionam para a entrada preservando destinos internos válidos, e 100% das tentativas de redirecionamento externo são bloqueadas.
- **SC-003**: 100% dos textos visíveis na tela de entrada, avisos de erro/cancelamento e ação de saída estão em Português do Brasil natural (zero termos em inglês), em Modo Claro e com conformidade WCAG 2.1 nível AA (`>= 44×44px`).
- **SC-004**: 100% dos cancelamentos ou falhas de conexão no fluxo Google retornam o usuário a um estado utilizável em menos de **3 segundos**, sem travamentos nem perda de navegação.

## Assumptions

- **Provedor Google configurado no ambiente**: O projeto de autenticação possui o identificador e segredo do Google configurados e as URLs de retorno autorizadas para desenvolvimento local e produção na Vercel.
- **Dados fornecidos pelo Google**: O sistema solicita apenas informações básicas de identificação (e-mail, nome e foto de perfil) necessárias para criar e reconhecer a conta do usuário.
- **Alinhamento com a Constituição v1.4.0**: Esta especificação substitui os antigos requisitos de cadastro por e-mail/senha e verificação por token descritos em `002-user-social-profile`.
