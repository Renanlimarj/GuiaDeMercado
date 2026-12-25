# Feature Specification: API Comercial para Integração de Supermercados Parceiros

**Feature Branch**: `010-supermarket-partner-api`

**Created**: 2026-12-25

**Status**: Draft

**Input**: User description: "Criação de APIs publicas, mas com necessidade de autenticação para inserir novos produtos, registrar preços e outras funcionalidades que façam sentido. O objetivo é vender essa API para os supermercados carregarem os seus preços e disponibilizar para a base de clientes do aplicativo."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Autenticar supermercados parceiros e isolar o acesso por loja autorizada (Priority: P1)

Como administrador do Guia de Supermercados e integrador de um supermercado parceiro, quero emitir, validar, rotacionar e revogar credenciais autenticadas vinculadas exclusivamente às lojas autorizadas de cada parceiro (com permissões granulares e limites de uso), para comercializar o acesso à API com segurança e garantir que nenhum concorrente altere dados de outra loja.

**Why this priority**: É a fundação comercial e de segurança da API. Sem autenticação robusta, isolamento estrito entre lojas/redes e controle de credenciais e limites, o serviço não pode ser exposto publicamente nem vendido com confiança a supermercados.

**Independent Test**: Pode ser testada integralmente criando um parceiro comercial vinculado a uma ou mais lojas, gerando uma credencial com escopos definidos, validando rejeição de chamadas sem credencial, com credencial inválida/revogada ou tentando escrever em uma loja não autorizada, e confirmando a aplicação de limites de uso e rotação segura de credencial.

**Acceptance Scenarios**:

1. **Given** que um administrador cadastra um parceiro comercial vinculado às lojas autorizadas (ex.: duas unidades da Rede Exemplo) e gera uma credencial de acesso, **When** o sistema do parceiro envia uma requisição autenticada para uma dessas lojas autorizadas, **Then** a autenticação é aceita e a operação é processada normalmente dentro dos escopos concedidos.
2. **Given** que uma requisição chega sem credencial, com credencial inválida, expirada ou revogada, **When** tenta acessar qualquer operação da API de parceiros, **Then** o sistema bloqueia a operação imediatamente com retorno claro e padronizado de não autorizado, sem alterar nenhum dado.
3. **Given** que uma credencial está autorizada apenas para a Loja A, **When** tenta registrar preços ou consultar dados operacionais da Loja B (pertencente a outro supermercado), **Then** o sistema recusa a operação com erro explícito de acesso negado, garantindo isolamento estrito entre parceiros.
4. **Given** que um parceiro suspeita de vazamento de chave ou cancela o plano comercial, **When** o administrador rotaciona ou revoga a credencial, **Then** a credencial revogada perde acesso imediatamente em todas as operações subsequentes (e a rotação permite emitir uma nova credencial sem perder o vínculo das lojas e o histórico de auditoria).
5. **Given** que uma integração parceira excede o limite de taxa configurado para seu plano (ex.: muitas chamadas por minuto), **When** envia requisições adicionais, **Then** o sistema recusa temporariamente o excesso informando de forma clara quando tentar novamente, protegendo a estabilidade da plataforma.

---

### User Story 2 - Carregar preços e ofertas (individualmente e em lote) para exibição aos clientes do aplicativo (Priority: P1)

Como supermercado parceiro conectado ao Guia de Supermercados, quero enviar atualizações individuais e em lote dos preços vigentes (incluindo preço promocional com validade e disponibilidade em loja) para os produtos das minhas lojas autorizadas, para que todos os usuários do aplicativo visualizem imediatamente meus preços atualizados e minhas ofertas ao planejar e fazer compras.

**Why this priority**: É a proposta de valor comercial principal que justifica a contratação da API pelos supermercados: automatizar a publicação diária de milhares de preços diretamente do sistema interno da loja para a base de clientes do aplicativo.

**Independent Test**: Pode ser testada enviando atualizações de preço unitárias e em lote (incluindo preços normais, preços promocionais com vigência, itens por kg, indisponibilidade em loja e um lote misto contendo itens válidos e inválidos), verificando processamento parcial transparente, proteção contra duplicação em reenvios e exibição correta no aplicativo com selo "Preço informado pela loja".

**Acceptance Scenarios**:

1. **Given** que um parceiro autenticado envia um preço válido para um produto já existente no catálogo (identificado pelo EAN ou identificador de produto sem EAN aprovado) em uma loja autorizada, **When** a requisição é processada, **Then** o sistema registra o preço (por item ou por kg) marcado com origem oficial da loja e data/hora da atualização, disponibilizando-o imediatamente aos usuários do aplicativo.
2. **Given** que o supermercado realiza a atualização diária de centenas ou milhares de produtos, **When** envia um lote contendo até 1.000 itens de preço de uma vez, **Then** o sistema valida cada item individualmente, grava todos os itens válidos e devolve um relatório claro indicando quantos foram aceitos, quantos foram rejeitados e o motivo exato de cada rejeição (processamento parcial sem descartar o lote inteiro por causa de poucos itens com erro).
3. **Given** que o supermercado deseja divulgar uma oferta por tempo limitado (ex.: `R$ 5,49` válido até domingo às 23:59, frente ao preço normal `R$ 6,99`), **When** envia preço promocional com data/hora de início e término de vigência, **Then** o aplicativo exibe a oferta em destaque dentro da vigência com selo em Português do Brasil (ex.: `"Oferta informada pela loja"`) e retorna automaticamente ao preço normal após o encerramento da validade.
4. **Given** que um produto fica temporariamente sem estoque em uma loja parceira, **When** o parceiro sinaliza disponibilidade como `Indisponível` para aquele produto naquela loja, **Then** o aplicativo deixa de destacá-lo como disponível naquele estabelecimento até que a loja envie nova sinalização de `Disponível`.
5. **Given** que o sistema do parceiro reenvia o mesmo lote ou mesma atualização de preço idêntica por falha de rede (usando chave de controle de envio ou mesmo preço/vigência repetido), **When** o reenvio chega, **Then** o sistema trata a operação sem duplicar registros históricos nem gerar distorções na inflação.
6. **Given** que um preço foi publicado pela API de um supermercado parceiro, **When** um cliente consulta esse produto na lista de compras (`003-shopping-list`) ou detalhes do produto, **Then** visualiza claramente a origem (`"Preço informado pela loja"` + tempo decorrido), mantendo intacto o ranking comunitário (`004-points-ranking`, onde envios de parceiros não geram pontos de usuário).

---

### User Story 3 - Consultar e cadastrar novos produtos com EAN no catálogo via API (Priority: P2)

Como supermercado parceiro integrando meu sortimento ao Guia de Supermercados, quero consultar produtos já cadastrados pelo EAN e inserir novos produtos industrializados (com EAN válido) que ainda não existam no catálogo, para conseguir publicar preços de todo o meu mix de produtos sem depender de cadastro manual prévio.

**Why this priority**: Supermercados frequentemente vendem itens regionais ou lançamentos ainda ausentes no catálogo; permitir consultar e criar produtos com EAN pela própria API elimina gargalos na carga de preços.

**Independent Test**: Pode ser testada consultando produtos por EAN (encontrado e não encontrado), cadastrando um novo produto com EAN-13/EAN-8 válido e atributos obrigatórios de `001-product-registration`, validando a rejeição de EAN inválido, código de balança prefixo `2` ou tentativa de criar produto sem EAN pela API de parceiro, e verificando que um EAN já existente retorna o produto existente sem sobrescrevê-lo indevidamente.

**Acceptance Scenarios**:

1. **Given** que o parceiro autenticado deseja mapear seu sortimento antes de carregar preços, **When** consulta o catálogo informando um ou mais códigos EAN (ou filtrando por categoria/nome), **Then** o sistema retorna os produtos correspondentes cadastrados no catálogo (incluindo produtos sem EAN gerenciados por administradores para permitir o envio de preços de hortifrúti/granel).
2. **Given** que o parceiro tenta cadastrar um novo produto industrializado com EAN-13 ou EAN-8 válido e inédito, informando os atributos obrigatórios definidos em `001-product-registration` (EAN, nome, categoria padronizada, conteúdo líquido e unidade de medida, além de opcionais como marca, embalagem e descrição), **When** envia a criação, **Then** o sistema valida o dígito verificador GS1 e os campos, cria o produto no catálogo global e o libera imediatamente para receber preços.
3. **Given** que o parceiro envia a criação de um produto cujo EAN já existe no catálogo global, **When** o sistema detecta o EAN existente, **Then** impede duplicação e retorna claramente a referência do produto já existente sem sobrescrever os atributos curados do catálogo.
4. **Given** que o parceiro tenta cadastrar um produto sem EAN ou com código interno de balança (EAN-13 iniciado por `2`), **When** envia a requisição, **Then** o sistema rejeita com mensagem clara explicando que parceiros só podem criar produtos com EAN padrão (devendo vincular itens a granel aos produtos sem EAN oficiais já cadastrados por administradores).

---

### User Story 4 - Acompanhar histórico de cargas, métricas agregadas da própria loja e documentação de integração (Priority: P2)

Como supermercado parceiro (e como administrador da plataforma comercializando a API), quero consultar o histórico e o resultado das cargas enviadas, acompanhar indicadores agregados da minha própria loja (como nota média das avaliações e volume de preços publicados, sem nunca acessar dados pessoais de clientes) e contar com documentação pública clara em Português do Brasil, para operar e monitorar a integração com transparência.

**Why this priority**: Facilita a venda B2B, acelera a integração pelas equipes técnicas dos supermercados e fornece visibilidade operacional tanto para o parceiro quanto para a gestão comercial do Guia de Supermercados.

**Independent Test**: Pode ser testada acessando a documentação pública de integração sem autenticação, consultando via credencial autenticada o histórico de lotes enviados (com status e resumo de aceitos/rejeitados) e o resumo agregado da própria loja (nota média e contagem de avaliações de `005-supermarket-rating`, validando 0 exposição de dados de usuários), além da visualização administrativa de consumo por parceiro.

**Acceptance Scenarios**:

1. **Given** que a equipe técnica de um supermercado interessado quer avaliar ou integrar o serviço, **When** acessa a documentação pública de integração do Guia de Supermercados, **Then** encontra em Português do Brasil a lista completa de operações disponíveis, regras de autenticação, formato dos campos, exemplos práticos, limites de taxa e catálogo padronizado de erros — sem expor nenhum dado privado.
2. **Given** que um parceiro enviou lotes de atualização de preços, **When** consulta seu histórico de cargas autenticando-se com sua credencial, **Then** visualiza os lotes recentes da sua loja com data/hora, total de itens enviados, total aceitos, total rejeitados e detalhamento dos erros para correção no seu sistema.
3. **Given** que um parceiro deseja acompanhar a percepção dos clientes sobre sua loja autorizada, **When** consulta o resumo público/agregado da própria loja via API, **Then** recebe apenas os dados agregados (nota média de 1 a 5, total de avaliações e distribuição por estrelas conforme `005-supermarket-rating`, além de total de produtos com preço ativo), sem jamais expor nomes, e-mails, listas de compras ou qualquer dado pessoal de usuários do aplicativo.
4. **Given** que o administrador do Guia de Supermercados gerencia os clientes pagantes da API, **When** consulta o painel/relatório de uso dos parceiros, **Then** visualiza por parceiro o status da credencial, volume de requisições e lotes processados no mês, taxa de erro e data da última sincronização por loja.

---

### Edge Cases

- **Envio de preço absurdamente distorcido por erro no sistema do supermercado (ex.: vírgula deslocada `R$ 599,00` em vez de `R$ 5,99`)**: O sistema deve aplicar validação de integridade (rejeitando valores <= 0 ou formatos inválidos) e manter a mesma crítica estatística de valores atípicos na Inflação Geral (`007-inflation-tracker`, faixa de `1/3` a `3×` da mediana recente), retornando um alerta explícito no relatório do lote sempre que um preço aceito apresentar desvio extremo para revisão rápida do parceiro.
- **Lote acima do tamanho máximo permitido**: Lotes com mais de 1.000 itens (ou envios acima do tamanho máximo estabelecido) devem ser rejeitados imediatamente com mensagem explicativa indicando o limite por lote para que o integrador divida o envio.
- **Preço promocional inválido ou com vigência inconsistente**: Se o parceiro enviar preço promocional maior ou igual ao preço normal, ou data de fim anterior à data de início, ou validade já expirada, o item deve ser rejeitado com erro específico de validação de promoção.
- **Conflito entre preço informado pela loja e preço registrado por um cliente na gôndola**: O sistema deve manter ambos os registros no histórico com suas respectivas datas e origens (`Loja parceira` vs `Comunidade`), exibindo com transparência qual é o registro mais recente (ou destacando ambos quando um cliente reportar divergência posterior na gôndola).
- **Credencial sem permissão para um escopo específico**: Se um parceiro possuir credencial autorizada apenas para envio de preços e tentar cadastrar um novo produto, o sistema deve recusar com erro claro de permissão insuficiente.
- **Produto inativo no catálogo**: Se o parceiro enviar preço para um produto marcado como `Inativo` em `001-product-registration`, o item deve ser rejeitado no lote com aviso claro informando que o produto está inativo no catálogo.
- **Tentativa de acesso a dados de usuários finais**: Nenhuma operação da API de parceiros deve aceitar parâmetros nem retornar campos relacionados a contas, perfis, seguidores, listas de compras ou histórico individual de clientes do aplicativo.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST disponibilizar um conjunto de **APIs públicas com autenticação obrigatória** voltadas a supermercados parceiros (redes ou lojas individuais), exigindo credencial válida e ativa em todas as operações de leitura operacional e escrita, com escopos de permissão granulares (no mínimo: leitura de catálogo, criação de produtos com EAN, publicação/consulta de preços e ofertas das lojas autorizadas, consulta de histórico de cargas e consulta de resumo agregado da própria loja).
- **FR-002**: O sistema MUST permitir a administradores da plataforma cadastrar parceiros comerciais, associá-los a uma ou mais lojas específicas (`Supermercado` em `006-supermarket-checkin-gps`), emitir credenciais com escopos e limites de uso configuráveis, rotacionar credenciais e revogar o acesso com efeito imediato.
- **FR-003**: O sistema MUST aplicar **isolamento estrito por loja autorizada**: toda operação de escrita de preços/ofertas ou consulta operacional da loja MUST validar que o estabelecimento alvo pertence às lojas vinculadas à credencial autenticada, bloqueando qualquer tentativa de acesso a estabelecimentos de terceiros.
- **FR-004**: O sistema MUST permitir a publicação de preços **individualmente** e **em lote** (suportando lotes de até **1.000 itens** por envio) para produtos do catálogo (`001-product-registration`, identificados por EAN ou por identificador oficial de produto sem EAN), aceitando para cada item:
  - Identificador do produto e identificador da loja autorizada;
  - **Valor normal vigente** (`> R$ 0,00`, respeitando a base `por item` ou `por kg` do produto);
  - **Preço promocional opcional** (`> R$ 0,00` e estritamente menor que o valor normal) acompanhado de data/hora de início e término de vigência;
  - **Disponibilidade em loja** (`Disponível` [padrão] ou `Indisponível`).
- **FR-005**: No processamento de cargas em lote, o sistema MUST aplicar **processamento parcial**: validar cada item individualmente, gravar todos os itens válidos e retornar relatório detalhado com contagem de aceitos, contagem de rejeitados e motivo específico de cada item rejeitado (incluindo alertas para preços com desvio extremo frente à referência recente do produto), além de garantir que reenvios idênticos com mesma chave de controle não dupliquem registros históricos.
- **FR-006**: Os preços e ofertas publicados por supermercados parceiros MUST ficar imediatamente disponíveis para consulta dos clientes no aplicativo (`003-shopping-list` e visualização de produtos/mercados), identificados de forma transparente com rótulo em Português do Brasil (`"Preço informado pela loja"` ou `"Oferta informada pela loja"` com data/hora de atualização), respeitando automaticamente o fim da vigência promocional e ocultando destaque de ofertas para itens sinalizados como `Indisponível`.
- **FR-007**: Os preços enviados por supermercados parceiros MUST integrar corretamente com o restante da plataforma:
  - **Não** atribuir pontos nem incluir contas de parceiros no ranking de usuários ativos (`004-points-ranking`);
  - **Não** alterar a Inflação Pessoal dos clientes (que considera exclusivamente registros pagos pelo próprio usuário), podendo contribuir para a **Inflação Geral** (`007-inflation-tracker`) passando pela mesma crítica estatística de valores atípicos;
  - **Não** sobrescrever nem apagar registros históricos feitos por clientes na gôndola, mantendo coexistência auditável por data e origem (`Loja parceira` vs `Comunidade`).
- **FR-008**: O sistema MUST permitir que parceiros autenticados com escopo de catálogo consultem produtos existentes (por EAN, nome ou categoria — incluindo produtos sem EAN cadastrados por administradores para mapeamento de hortifrúti/granel) e cadastrem novos produtos **exclusivamente com EAN válido** (`EAN-8` ou `EAN-13`), aplicando integralmente todas as validações de `001-product-registration` (dígito verificador GS1, rejeição de código de balança prefixo `2`, campos obrigatórios e retorno do produto existente sem sobrescrever em caso de EAN já cadastrado).
- **FR-009**: O sistema MUST permitir que parceiros autenticados consultem seus próprios preços vigentes publicados, o histórico de cargas/lotes processados (com resultados e erros por item) e o resumo agregado de avaliações da própria loja (`005-supermarket-rating`), garantindo **zero exposição de dados pessoais** de clientes (perfis, listas de compras, histórico de ações ou identidades individuais).
- **FR-010**: O sistema MUST aplicar limites de taxa (proteção contra sobrecarga e suporte a planos comerciais) por credencial/parceiro, retornar mensagens de erro claras, estruturadas e consistentes em Português do Brasil (informando quando tentar novamente em caso de limite atingido) e registrar trilha de auditoria e métricas de consumo mensal por parceiro para gestão administrativa e comercial.
- **FR-011**: O sistema MUST disponibilizar documentação pública de integração clara e atualizada em Português do Brasil cobrindo autenticação, escopos, operações disponíveis, regras de validação, limites de uso, códigos de erro e exemplos práticos de cargas individuais e em lote.

### Key Entities *(include if feature involves data)*

- **Parceiro Comercial (Commercial Partner)**: Representa um supermercado ou rede contratante do acesso à API comercial.
  - Atributos principais: Identificador, Razão Social / Nome Fantasia, CNPJ, Plano / Limites de Uso, Lojas Autorizadas (`Supermercado`), Status (`Ativo`, `Suspenso` ou `Inativo`) e Data de Criação.
- **Credencial de Integração (Partner API Credential)**: Representa uma chave de acesso autenticada emitida para um parceiro comercial.
  - Atributos principais: Identificador, Parceiro Comercial, Nome/Rótulo da Credencial, Escopos de Permissão, Lojas Autorizadas (subconjunto das lojas do parceiro), Status (`Ativa`, `Rotacionada` ou `Revogada`), Data de Validade (opcional), Data de Criação e Data do Último Uso.
- **Lote de Carga de Preços (Price Ingestion Batch)**: Representa um envio em lote de atualizações de preço submetido por um parceiro.
  - Atributos principais: Identificador, Parceiro Comercial, Credencial Utilizada, Chave de Controle contra Duplicidade (opcional), Total de Itens Recebidos, Total Aceitos, Total Rejeitados, Detalhamento de Erros por Item e Data/Hora de Processamento.
- **Registro de Preço de Produto (Product Price Record)** *(extensão sobre a entidade de `003-shopping-list`)*: Incorpora origem do preço (`Comunidade` ou `Loja parceira`), campos opcionais de oferta (`Preço Promocional`, `Início da Vigência`, `Fim da Vigência`) e `Disponibilidade em Loja` (`Disponível` ou `Indisponível`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um supermercado parceiro consegue autenticar-se, consultar produtos por EAN e publicar um lote de 1.000 preços em menos de 10 segundos por lote, com 100% dos itens válidos refletidos para os clientes do aplicativo em até 30 segundos após o recebimento.
- **SC-002**: 100% das chamadas sem credencial válida, com credencial revogada, sem escopo adequado ou direcionadas a lojas de terceiros são bloqueadas sem qualquer exposição ou alteração de dados.
- **SC-003**: 100% dos envios em lote contendo mistura de itens válidos e inválidos preservam os itens válidos e retornam diagnóstico específico para cada item rejeitado, sem duplicar registros em reenvios idênticos.
- **SC-004**: 100% dos preços e ofertas enviados por parceiros exibem no aplicativo a identificação transparente de origem em Português do Brasil (`"Preço informado pela loja"` / `"Oferta informada pela loja"`), encerram ofertas automaticamente ao fim da vigência e geram 0 pontos no ranking comunitário (`004-points-ranking`).
- **SC-005**: 0% de exposição de dados pessoais de usuários finais do aplicativo em qualquer resposta da API de parceiros.
- **SC-006**: Equipes técnicas de supermercados parceiros conseguem realizar a primeira autenticação e enviar a primeira carga de teste seguindo exclusivamente a documentação pública de integração em menos de 30 minutos.

## Assumptions

- **Modelo comercial e gestão de cobrança (v1)**: Esta especificação cobre a capacidade técnica e operacional da API comercial (cadastro de parceiros, emissão/revogação de credenciais, escopos, limites por plano e métricas de consumo para faturamento). A cobrança financeira automatizada (emissão de boletos, cartões de crédito e notas fiscais de assinatura) fica fora do escopo da v1, podendo ser conectada posteriormente usando as métricas de consumo já coletadas.
- **Ambiente de teste / homologação para parceiros**: Assume-se que parceiros em fase de integração poderão utilizar uma loja de homologação ou credencial de testes separada antes de publicar preços reais para os clientes do aplicativo (detalhado no planejamento técnico).
- **Criação de produtos sem EAN permanece exclusiva de administradores**: Mantendo a regra de consistência definida em `001-product-registration` e `003-shopping-list`, parceiros podem criar via API apenas produtos industrializados com EAN válido; para enviar preços de itens a granel/hortifrúti sem EAN, o parceiro vincula o preço ao identificador oficial dos produtos sem EAN mantidos pelos administradores.
- **Convivência entre preços da loja e preços de clientes**: Preços enviados por supermercados parceiros enriquecem a cobertura e atualização do aplicativo sem desvalorizar a colaboração dos clientes; ambos convivem no histórico identificados claramente por origem e data.
- **Conformidade com a Constituição v1.3.0**: Todos os selos, textos exibidos no aplicativo ao consumidor final (ex.: `"Preço informado pela loja"`, `"Oferta informada pela loja"`) e a documentação pública seguem 100% Português do Brasil, sem estrangeirismos desnecessários na interface do usuário.
