# Feature Specification: Cadastro de Produtos de Supermercado

**Feature Branch**: `001-product-registration`

**Created**: 2026-12-24

**Status**: Draft

**Input**: User description: "Cadastro de produtos. Esses produtos devem ter os atributos de produtos comuns de super mercado onde seu ID único é o EAN que é o código de barras do produto que fica no supermercado."

## Clarifications

### Session 2026-12-24

- Q: Onde a leitura de código de barras pela câmera deve estar disponível na v1 e o que deve acontecer assim que um EAN válido for lido? → A: Disponível tanto na tela de catálogo/busca (abre detalhes se existir ou oferece cadastro com o EAN preenchido se não existir) quanto no formulário de cadastro (preenche o campo EAN ou avisa e oferece acesso ao registro existente se já estiver cadastrado).
- Q: Quando o usuário escanear ou digitar um EAN válido que ainda não existe no catálogo, o sistema deve manter o preenchimento dos atributos do produto totalmente manual na v1 ou consultar uma base externa para tentar pré-preencher os dados? → A: Fluxo preparado para consulta opcional a uma fonte externa de pré-preenchimento (sem provedor externo conectado inicialmente na v1), com fallback imediato para cadastro manual e permissão de revisão/edição de qualquer dado pré-preenchido quando uma fonte externa estiver ativa.
- Q: Como o cadastro e a consulta de produtos devem se comportar quando o usuário estiver dentro do supermercado com sinal de internet fraco ou ausente na v1? → A: Catálogo online com preservação local de rascunho no dispositivo; exige conexão para consultar e salvar no catálogo, mantendo os dados preenchidos salvos como rascunho e oferecendo nova tentativa quando a rede retornar.
- Q: Como deve funcionar a remoção de produtos no catálogo online na v1, considerando que o EAN é imutável após o cadastro e que funcionalidades futuras (como preços e listas de compras) vão referenciar esses produtos? → A: Permitir desativar/reativar sempre e permitir exclusão permanente (mediante confirmação explícita) apenas para produtos sem registros vinculados, bloqueando a exclusão definitiva e orientando pela desativação quando houver vínculos.
- Q: Produtos sem código de barras EAN (como hortifrúti e itens a granel) podem ser registrados no cadastro de produtos? → A: Sim, exclusivamente por administradores do sistema (garantindo padronização e evitando duplicidades); usuários comuns continuam podendo cadastrar somente produtos com código EAN válido.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cadastrar novo produto de supermercado pelo EAN (Priority: P1)

Como usuário do Guia de Mercado, quero cadastrar um novo produto de supermercado informando seu código de barras (EAN) — seja lendo pela câmera do celular ou digitando manualmente — e seus atributos comuns (nome, marca, categoria, unidade de medida, conteúdo líquido, tipo de embalagem, descrição e imagem opcional), para construir uma base padronizada de produtos identificados de forma única.

**Why this priority**: É a funcionalidade central do pedido. Sem a capacidade de registrar produtos com EAN único e atributos padronizados de supermercado (com entrada rápida por câmera ou digitação manual), o catálogo não existe e nenhuma funcionalidade dependente (como busca ou futuras comparações de preço) pode operar.

**Independent Test**: Pode ser testada integralmente preenchendo o formulário de cadastro em um dispositivo móvel (via leitura pela câmera ou digitação manual) com um EAN válido e atributos obrigatórios, salvando o registro e verificando a confirmação de sucesso e a rejeição de EANs inválidos ou duplicados.

**Acceptance Scenarios**:

1. **Given** que o usuário está na tela de cadastro de produto em um dispositivo móvel, **When** informa (por leitura de câmera ou digitação manual) um EAN-13 válido e inédito (por exemplo, `7891000100103`), nome do produto (`Leite Condensado Integral`), marca (`Moça`), categoria (`Mercearia`), conteúdo líquido (`395`), unidade de medida (`g`) e confirma o salvamento, **Then** o sistema valida os dados, registra o produto usando o EAN como identificador único, exibe confirmação clara de sucesso e disponibiliza o produto no catálogo.
2. **Given** que o usuário está no formulário de cadastro e aciona o leitor de câmera, **When** aponta para um código EAN-13 ou EAN-8 válido e inédito, **Then** o sistema fecha o leitor, preenche automaticamente o campo EAN com o código reconhecido e fornece confirmação clara da leitura.
3. **Given** que o usuário informa um EAN-8 válido e inédito (para embalagens pequenas), **When** preenche os demais campos obrigatórios e salva, **Then** o sistema aceita o formato EAN-8 e cadastra o produto normalmente.
4. **Given** que já existe um produto cadastrado com o EAN `7891000100103`, **When** o usuário escaneia pela câmera ou digita esse mesmo EAN no formulário de cadastro, **Then** o sistema impede o cadastro duplicado, informa claramente que o EAN já está registrado e oferece acesso direto para visualizar o produto existente.
5. **Given** que o usuário digita ou escaneia um código com quantidade incorreta de dígitos, formato incompatível ou dígito verificador inválido, **When** a leitura ocorre, o usuário sai do campo ou tenta salvar, **Then** o sistema bloqueia o envio e exibe uma mensagem de erro específica e acionável associada ao campo de EAN.
6. **Given** que o usuário perde conexão com a rede durante o envio do formulário, **When** tenta salvar o produto, **Then** o sistema preserva todos os dados preenchidos sem perdê-los, informa a falha de comunicação de forma clara e oferece opção de tentar novamente.
7. **Given** que o usuário informa ou escaneia um EAN válido ainda não existente no catálogo, **When** o sistema verifica se há dados de pré-preenchimento disponíveis em uma fonte externa configurada, **Then** caso a fonte externa retorne atributos, o formulário pré-preenche os campos encontrados permitindo revisão e edição livre pelo usuário; caso nenhuma fonte externa esteja configurada, o EAN não seja encontrado ou a consulta falhe, o usuário segue imediatamente para o preenchimento manual sem bloqueio.

---

### User Story 2 - Consultar e buscar produtos cadastrados (Priority: P1)

Como usuário do Guia de Mercado, quero listar, buscar por EAN (incluindo leitura direta pela câmera), nome ou marca e filtrar por categoria os produtos cadastrados, bem como abrir seus detalhes completos, para verificar rapidamente se um produto já existe no catálogo e consultar suas informações de supermercado.

**Why this priority**: O cadastro só entrega valor imediato quando o usuário consegue confirmar o que foi salvo e localizar rapidamente um produto pelo código de barras (escaneando na gôndola) ou pelo nome durante o uso cotidiano.

**Independent Test**: Pode ser testada cadastrando produtos de categorias distintas e verificando a listagem inicial, o estado vazio (quando não há produtos ou resultados), a leitura via câmera pela tela de catálogo/busca (tanto para EAN existente quanto inexistente), a busca exata por EAN digitado, a busca parcial por nome/marca, o filtro por categoria e a visualização completa dos atributos de um produto selecionado.

**Acceptance Scenarios**:

1. **Given** que existem produtos cadastrados no catálogo, **When** o usuário acessa a lista de produtos em uma tela móvel (a partir de 320px de largura), **Then** os produtos são exibidos em layout legível sem rolagem horizontal, mostrando ao menos nome, marca (quando informada), conteúdo com unidade, categoria e EAN.
2. **Given** que o usuário está na tela de catálogo/busca e aciona o leitor de código de barras pela câmera, **When** escaneia um EAN já cadastrado (ativo ou inativo), **Then** o sistema abre diretamente os detalhes do produto correspondente (indicando claramente o status caso esteja inativo).
3. **Given** que o usuário está na tela de catálogo/busca e escaneia pela câmera ou digita um código EAN válido ainda não cadastrado, **When** a consulta é concluída sem correspondência, **Then** o sistema informa que o EAN ainda não está cadastrado e oferece atalho direto para abrir o formulário de cadastro com o EAN já preenchido.
4. **Given** que o usuário tenta usar o leitor de câmera mas a permissão é negada ou o dispositivo não possui câmera disponível, **When** o leitor é acionado, **Then** o sistema exibe uma mensagem explicativa com orientação de recuperação e oferece alternância imediata para digitação manual do EAN sem interromper a jornada.
5. **Given** que o usuário digita parte do nome ou da marca (sem sensibilidade a maiúsculas, minúsculas ou acentos) e opcionalmente seleciona uma categoria, **When** aplica a busca, **Then** o sistema exibe apenas os produtos compatíveis com todos os critérios selecionados.
6. **Given** que não há produtos cadastrados ou nenhum produto atende aos filtros aplicados, **When** a listagem é exibida, **Then** o sistema apresenta um estado vazio orientativo com ação clara para cadastrar o primeiro produto ou limpar os filtros.
7. **Given** que o usuário seleciona um produto da lista, **When** abre a visualização de detalhes, **Then** o sistema exibe todos os atributos cadastrados do produto, incluindo EAN, nome, marca, categoria, conteúdo líquido e unidade, tipo de embalagem, descrição complementar, imagem (ou marcador visual padrão), status e datas de criação e última atualização.

---

### User Story 3 - Editar atributos de um produto cadastrado (Priority: P2)

Como usuário do Guia de Mercado, quero editar os atributos de um produto já cadastrado (corrigindo nome, marca, categoria, peso/volume, embalagem, descrição ou imagem) sem alterar seu identificador único EAN, para manter os dados do catálogo precisos e atualizados.

**Why this priority**: Erros de digitação e mudanças de embalagem/descrição acontecem com frequência em produtos de supermercado; permitir edição garante a qualidade contínua do catálogo sem exigir exclusão e recadastro.

**Independent Test**: Pode ser testada abrindo um produto existente, alterando campos permitidos, verificando que o EAN permanece protegido contra alteração e confirmando que as mudanças são salvas e refletidas na visualização e nas buscas.

**Acceptance Scenarios**:

1. **Given** que o usuário abriu os detalhes de um produto cadastrado, **When** aciona a opção de editar, altera a marca, o conteúdo líquido e a descrição complementar e confirma o salvamento, **Then** o sistema valida os novos valores, atualiza o registro, atualiza a data da última modificação e exibe confirmação de sucesso.
2. **Given** que o usuário está na tela de edição de um produto, **When** visualiza o campo EAN, **Then** o EAN é exibido apenas para leitura (não editável), garantindo a integridade do identificador único do produto.
3. **Given** que o usuário remove o valor de um campo obrigatório ou informa um conteúdo líquido menor ou igual a zero durante a edição, **When** tenta salvar, **Then** o sistema impede a gravação e destaca os campos inválidos com orientações claras para correção.
4. **Given** que o usuário iniciou alterações mas decide cancelar, **When** aciona cancelar após modificar campos, **Then** o sistema solicita confirmação antes de descartar alterações não salvas ou retorna sem alterar o cadastro original.

---

### User Story 4 - Desativar, reativar ou excluir produto do catálogo (Priority: P3)

Como usuário do Guia de Mercado, quero poder desativar produtos que saíram de linha (e reativá-los se necessário) ou excluir produtos cadastrados por engano mediante confirmação explícita, para manter o catálogo limpo e confiável sem risco de perdas acidentais.

**Why this priority**: Mantém a higiene do catálogo ao longo do tempo, mas não bloqueia o uso inicial de cadastro, consulta e correção de produtos.

**Independent Test**: Pode ser testada alternando o status de um produto entre ativo e inativo (verificando como ele aparece nos filtros) e executando uma exclusão definitiva após confirmação explícita, garantindo que o EAN excluído fique novamente disponível para um novo cadastro.

**Acceptance Scenarios**:

1. **Given** que o usuário visualiza um produto ativo, **When** opta por desativá-lo e confirma a ação, **Then** o status do produto passa para inativo, o produto deixa de aparecer na listagem padrão de produtos ativos e continua consultável ao filtrar por produtos inativos ou buscar pelo seu EAN exato.
2. **Given** que existe um produto inativo com um determinado EAN, **When** um usuário tenta cadastrar um novo produto com o mesmo EAN, **Then** o sistema informa que já existe um registro inativo com aquele EAN e permite reativá-lo em vez de criar duplicidade.
3. **Given** que o usuário opta por excluir permanentemente um produto cadastrado por engano que não possui registros vinculados, **When** confirma a exclusão em uma etapa de confirmação explícita informando o nome e o EAN do produto, **Then** o produto é removido do catálogo, uma confirmação de sucesso é exibida e o respectivo EAN pode ser reutilizado em um novo cadastro futuro.
4. **Given** que um produto possui registros vinculados (como histórico futuro de preços ou listas), **When** o usuário tenta excluí-lo permanentemente, **Then** o sistema impede a exclusão definitiva, explica que o item possui histórico vinculado e oferece a desativação como alternativa segura.

---

### Edge Cases

- **EAN com espaços, hífens ou zeros à esquerda**: Se o usuário colar ou digitar um EAN com espaços ou separadores (ex.: `789 1000 10010 3`), o sistema deve normalizar removendo separadores antes de validar, preservando estritamente eventuais zeros à esquerda (ex.: `0789100010010` não pode perder o zero inicial).
- **EAN com tamanho inválido ou dígito verificador incorreto**: Códigos com menos de 8 dígitos, entre 9 e 12 dígitos, mais de 13 dígitos ou com dígito verificador incompatível com a regra padrão EAN-8/EAN-13 devem ser rejeitados com mensagem explicativa.
- **Códigos de barras de peso variável (balança interna de supermercado)**: Códigos EAN-13 iniciados pelo dígito `2` (gerados por balanças internas de loja com preço/peso embutido) devem ser rejeitados com orientação clara de que o catálogo aceita apenas códigos EAN padrão de produtos industrializados.
- **Conteúdo líquido inválido ou extremo**: Valores iguais a zero, negativos ou não numéricos no conteúdo líquido devem ser rejeitados; valores decimais com vírgula ou ponto (ex.: `1,5 L` ou `0.5 kg`) devem ser aceitos e padronizados na exibição conforme o formato brasileiro.
- **Textos com espaços excedentes ou caracteres especiais**: Espaços extras no início ou fim de nome, marca e descrição devem ser removidos automaticamente; nomes compostos apenas por espaços devem ser considerados vazios.
- **Imagem de produto inválida ou falha ao carregar**: Caso o usuário anexe um arquivo em formato não suportado ou acima do limite permitido, o sistema deve rejeitar o arquivo com mensagem clara sem perder o restante do formulário; se uma imagem já cadastrada falhar ao carregar, deve ser exibido um marcador visual padrão.
- **Tentativa simultânea de cadastrar o mesmo EAN**: Se dois usuários ou dispositivos tentarem registrar o mesmo EAN ao mesmo tempo, apenas um cadastro deve concluir com sucesso e o outro deve receber aviso claro de que o EAN já existe.
- **Conectividade intermitente ou lenta em dispositivo móvel**: Estados de carregamento devem impedir envios duplicados (bloqueio do botão enquanto salva); em caso de queda ou ausência de rede durante leitura ou salvamento, o sistema deve exibir estado claro de indisponibilidade com botão de nova tentativa e preservar o rascunho do formulário localmente no dispositivo (inclusive em recarregamentos ou trocas de aplicativo) até o envio bem-sucedido ou descarte explícito pelo usuário.
- **Permissão de câmera negada ou dispositivo sem câmera**: Se o usuário recusar o acesso à câmera ou utilizar um aparelho sem câmera suportada, o sistema deve apresentar mensagem clara explicando como habilitar a permissão e manter acesso imediato à digitação manual do EAN.
- **Leitura pela câmera de código não suportado ou mal enquadrado**: Se a câmera capturar um formato incompatível (como QR code), um código EAN-13 interno de balança iniciado por `2` ou um código com dígito verificador inválido, o sistema deve exibir aviso imediato e permitir nova leitura sem fechar o fluxo ou alternar para digitação manual em um toque.
- **Leitura em baixa iluminação ou múltiplos códigos próximos**: O leitor de câmera deve exibir uma área guia de enquadramento para evitar leituras acidentais de rótulos adjacentes, liberar a câmera imediatamente ao fechar ou concluir a leitura (para preservar bateria) e oferecer acionamento de lanterna quando disponível no dispositivo.
- **Consulta externa indisponível, lenta ou com dados parciais**: Quando uma fonte externa de pré-preenchimento estiver configurada mas falhar, demorar além do aceitável ou retornar apenas parte dos atributos, o sistema não pode bloquear o cadastro nem sobrescrever campos já editados pelo usuário, permitindo concluir o preenchimento manualmente de imediato.
- **Tentativa de exclusão permanente de produto com vínculos**: Caso um produto já esteja referenciado por outros registros do sistema (em módulos futuros como preços ou listas), a exclusão permanente deve ser bloqueada com mensagem clara que oriente o usuário a desativar o produto em vez de excluí-lo.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST permitir o cadastro de produtos de supermercado por usuários comuns exclusivamente mediante código **EAN** (EAN-8 ou EAN-13) como identificador único e obrigatório do produto, e MUST permitir exclusivamente a **administradores do sistema** cadastrar produtos **sem EAN** (como hortifrúti, açougue e padaria a granel) identificados por identificador interno padronizado e nome único dentro da categoria.
- **FR-002**: O sistema MUST validar o código EAN quanto a formato numérico (8 ou 13 dígitos após remoção de espaços/hífens), preservação de zeros à esquerda, rejeição de códigos internos de balança (EAN-13 iniciados por `2`) e conferência obrigatória do dígito verificador padrão GS1.
- **FR-003**: O sistema MUST garantir unicidade absoluta do EAN em todo o catálogo, impedindo a criação de dois produtos com o mesmo EAN (inclusive quando um registro existente estiver inativo).
- **FR-004**: O sistema MUST exigir os seguintes atributos obrigatórios no cadastro de cada produto:
  - **EAN** (identificador único de 8 ou 13 dígitos);
  - **Nome do produto** (texto descritivo principal, de 2 a 150 caracteres);
  - **Categoria** (seleção a partir de uma lista padronizada de seções de supermercado: Mercearia, Hortifrúti, Açougue e Peixaria, Padaria e Confeitaria, Frios e Laticínios, Bebidas, Congelados, Higiene Pessoal, Limpeza, Utilidades Domésticas, Pet Shop, Bebês e Outros);
  - **Conteúdo líquido / Quantidade** (número positivo maior que zero, aceitando até 3 casas decimais para `g`, `kg`, `ml` e `L`, e apenas número inteiro positivo para `un`);
  - **Unidade de medida** (seleção padronizada entre: `g`, `kg`, `ml`, `L`, `un`).
- **FR-005**: O sistema MUST suportar os seguintes atributos opcionais comuns de produtos de supermercado:
  - **Marca** (texto de até 80 caracteres);
  - **Tipo de embalagem** (seleção padronizada entre: Pacote, Caixa, Garrafa, Lata, Pote, Sachê, Bandeja, Frasco, Saco, Unidade, Outra);
  - **Descrição complementar** (texto livre de até 500 caracteres para detalhes como sabor, versão light/integral, sem glúten, zero lactose etc.);
  - **Imagem do produto** (uma imagem representativa em formato comum de foto — JPG, PNG ou WebP — com tamanho máximo de 5 MB).
- **FR-006**: O sistema MUST registrar automaticamente o **status** do produto (padrão `Ativo` ao cadastrar) e as datas/horas de **criação** e **última atualização**.
- **FR-007**: O sistema MUST permitir a listagem de produtos cadastrados (exibindo por padrão os produtos ativos) com opção de visualizar também produtos inativos.
- **FR-008**: O sistema MUST permitir buscar produtos pelo código EAN exato, por trechos do nome ou da marca (ignorando diferenças de maiúsculas/minúsculas e acentuação) e filtrar por categoria, podendo combinar busca textual e filtro simultaneamente.
- **FR-009**: Quando uma busca por um EAN válido não encontrar nenhum produto cadastrado, o sistema MUST oferecer uma ação direta para iniciar o cadastro de um novo produto com o EAN pesquisado já preenchido.
- **FR-010**: O sistema MUST exibir uma visualização detalhada com todos os atributos cadastrados de um produto selecionado.
- **FR-011**: O sistema MUST permitir a edição de todos os atributos do produto (obrigatórios e opcionais), mantendo o **EAN imutável** após o cadastro inicial e aplicando as mesmas regras de validação do cadastro.
- **FR-012**: O sistema MUST permitir desativar um produto ativo e reativar um produto inativo a qualquer momento, e MUST permitir excluir permanentemente um produto apenas quando ele não possuir registros vinculados, mediante confirmação explícita que apresente o nome e o EAN do item afetado (bloqueando a exclusão definitiva e sugerindo desativação caso existam vínculos).
- **FR-013**: O sistema MUST apresentar, em todos os fluxos (listagem, busca, detalhes, cadastro, edição, ativação/desativação e exclusão), estados consistentes e acessíveis de carregamento, estado vazio, erro com ação de recuperação e confirmação de sucesso.
- **FR-014**: O sistema MUST funcionar prioritariamente em dispositivos móveis (a partir de 320px de largura), sem rolagem horizontal, com alvos de toque de no mínimo 44x44px, teclado numérico apropriado para campos de EAN e quantidade, navegação completa por teclado e conformidade com critérios de acessibilidade WCAG 2.1 nível AA.
- **FR-015**: O sistema MUST operar sobre o catálogo online (exigindo conectividade para consultas e gravações), prevenir envios duplicados durante operações de salvamento, preservar automaticamente como rascunho local no dispositivo os dados não salvos do formulário em caso de erro de validação, queda de conexão ou interrupção temporária (até conclusão do envio ou descarte explícito) e oferecer ação clara de nova tentativa quando a conexão for restabelecida.
- **FR-016**: O sistema MUST disponibilizar leitura de código de barras (EAN-13 e EAN-8) pela câmera traseira do dispositivo tanto na tela de catálogo/busca quanto no formulário de cadastro de produto.
- **FR-017**: Ao reconhecer um EAN válido pela câmera, o sistema MUST:
  - Na tela de catálogo/busca: abrir diretamente os detalhes do produto se o EAN já estiver cadastrado (ativo ou inativo), ou oferecer ação imediata para cadastrar um novo produto com o EAN pré-preenchido se ainda não existir;
  - No formulário de cadastro: preencher automaticamente o campo EAN se inédito, ou alertar que o EAN já existe (oferecendo acesso direto ao produto existente ou opção de reativação caso esteja inativo).
- **FR-018**: O leitor de câmera MUST fornecer área visual de enquadramento, confirmação clara ao reconhecer o código, encerramento e liberação imediata da câmera após a leitura ou cancelamento, tratamento amigável de permissão negada/câmera indisponível e acesso em um toque para alternar à digitação manual do EAN.
- **FR-019**: Ao receber um EAN válido ainda não cadastrado, o sistema MUST oferecer um ponto extensível de consulta a uma fonte externa opcional de dados de produto para pré-preenchimento de atributos (como nome, marca, categoria, conteúdo líquido, unidade, embalagem, descrição e imagem); todos os campos pré-preenchidos MUST permanecer editáveis pelo usuário, e a ausência de fonte externa configurada, a falta de correspondência ou qualquer indisponibilidade MUST resultar em fallback imediato e não bloqueante para preenchimento manual.
- **FR-020**: Para produtos **sem EAN** cadastrados exclusivamente por administradores do sistema (como hortifrúti e itens a granel), o sistema MUST exigir nome padronizado (único dentro da categoria, ignorando maiúsculas/minúsculas e acentos), categoria e base de venda/preço (`por item` ou `por kg`), bloqueando qualquer tentativa de usuário comum criar ou editar a ausência de EAN e impedindo duplicidade no catálogo.

### Key Entities *(include if feature involves data)*

- **Produto (Product)**: Representa um item comercializável padronizado de supermercado, podendo ser industrializado (identificado de forma única pelo seu código de barras EAN) ou sem código de barras (hortifrúti/a granel, cadastrado exclusivamente por administradores do sistema).
  - Atributos principais: Identificador de catálogo, EAN (obrigatório, único e imutável para produtos cadastrados por usuários comuns; ausente apenas em produtos a granel/hortifrúti cadastrados por administradores), Nome, Marca (opcional), Categoria, Conteúdo Líquido e Unidade de Medida (ou Base de Preço `por item` / `por kg` para itens sem EAN), Tipo de Embalagem (opcional), Descrição Complementar (opcional), Imagem (opcional), Status (`Ativo` ou `Inativo`), Data de Criação e Data da Última Atualização.
- **Categoria de Supermercado (Product Category)**: Classificação padronizada de seções de supermercado utilizada para organizar, cadastrar e filtrar produtos de forma consistente.
- **Unidade de Medida (Unit of Measure)**: Padrão quantitativo (`g`, `kg`, `ml`, `L`, `un`) associado ao conteúdo líquido da embalagem, garantindo padronização e viabilizando futuras comparações proporcionais de preço.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Usuários conseguem completar o cadastro de um novo produto de supermercado em um dispositivo móvel em menos de 45 segundos, do início do formulário até a confirmação de salvamento.
- **SC-002**: 100% das tentativas de cadastro com EAN inválido (formato incorreto, dígito verificador incorreto ou código de balança interna) ou duplicado são impedidas antes da gravação, com feedback claro ao usuário.
- **SC-003**: Usuários localizam um produto específico por EAN, nome, marca ou categoria em menos de 1 segundo de tempo de resposta percebido para catálogos de até 10.000 produtos sob condições típicas de rede móvel.
- **SC-004**: Interações locais no formulário (digitação, validação de campos, seleção de filtros e abertura de confirmações) apresentam resposta visual imediata em menos de 100 milissegundos, e a tela inicial do catálogo carrega em até 2,5 segundos em dispositivos móveis intermediários sem deslocamentos inesperados de layout.
- **SC-005**: Pelo menos 90% dos usuários conseguem cadastrar, localizar e editar um produto na primeira tentativa sem necessidade de instruções externas, utilizando apenas toque em uma tela de celular (320px a 375px de largura).
- **SC-006**: 0% de perda de dados preenchidos em formulário quando ocorre falha de validação ou indisponibilidade momentânea de conexão durante o envio.
- **SC-007**: A leitura de códigos EAN-13 e EAN-8 pela câmera em condições normais de iluminação de supermercado é concluída em menos de 3 segundos após o enquadramento, com alternância para digitação manual disponível em 1 toque sempre que necessário.

## Assumptions

- **Padrão de código de barras e produtos sem EAN (v1)**: Para produtos industrializados (cadastráveis por usuários comuns e administradores), o catálogo aceita os padrões globais **EAN-13** e **EAN-8** com validação de dígito verificador GS1 e rejeita códigos internos de balança (EAN-13 com prefixo `2`). Produtos a granel sem código de barras (como hortifrúti, padaria e açougue) podem ser cadastrados no catálogo **exclusivamente por administradores do sistema** para preservar consistência e evitar duplicidades.
- **Entrada do EAN (v1)**: O preenchimento e a consulta por EAN suportam tanto leitura automática de código de barras (EAN-13 e EAN-8) pela câmera do dispositivo quanto digitação manual (otimizada com teclado numérico móvel) e colagem, garantindo funcionamento completo mesmo em dispositivos sem câmera ou com permissão negada.
- **Pré-preenchimento por fonte externa (v1)**: Nenhum provedor externo de catálogo de EAN está conectado inicialmente na v1; o fluxo de cadastro já prevê o ponto de integração para pré-preenchimento futuro, operando por padrão em modo de fallback direto para entrada manual sem atrasar o usuário.
- **Conectividade e persistência (v1)**: O catálogo opera de forma centralizada online para garantir verificação imediata de unicidade do EAN; para resiliência em supermercados com sinal instável, rascunhos de formulário são preservados localmente no dispositivo até o salvamento ou descarte explícito, ficando a sincronização completa em modo offline-first fora do escopo da v1.
- **Separação entre produto e preço**: Esta especificação cobre exclusivamente o cadastro mestre de produtos e seus atributos intrínsecos. Preços por supermercado, histórico de ofertas, disponibilidade em loja e listas de compras serão especificados em funcionalidades separadas que referenciarão o produto pelo seu EAN.
- **Controle de acesso (v1)**: Usuários autenticados comuns podem consultar o catálogo e cadastrar/editar produtos com EAN (enquanto visitantes não autenticados consultam em modo leitura conforme `002-user-social-profile`); o cadastro e gerenciamento de produtos **sem EAN** é restrito exclusivamente ao perfil de **administrador do sistema**.
- **Idioma e localização**: A interface, categorias, unidades de medida e formatação numérica seguem o padrão brasileiro (Português do Brasil, vírgula como separador decimal na exibição).
- **Lista de categorias e embalagens**: As listas iniciais de categorias de supermercado e tipos de embalagem são fixas e pré-definidas nesta versão para garantir consistência nos cadastros, sem necessidade de tela administrativa separada para gerenciar categorias na v1.
- **Uso de imagem do produto**: A imagem é opcional para não desacelerar o cadastro rápido no supermercado, aceitando formatos fotográficos comuns de celular com limite de tamanho razoável (ex.: até 5 MB) para preservar consumo de dados móveis e desempenho.
