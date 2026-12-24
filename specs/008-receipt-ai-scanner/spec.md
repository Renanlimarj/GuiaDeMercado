# Feature Specification: Leitura de Cupom Fiscal (QR Code Fiscal e Fallback por Visão Computacional)

**Feature Branch**: `008-receipt-ai-scanner`

**Created**: 2026-12-24

**Status**: Draft

**Input**: User description: "Funcionalidade para o usuário scanear sua nota fiscal, após a compra e o sistema irá identificar os itens e os preços do cupom fiscal utiliznado mecanismos de IA. Não sei ao certo como implementar isso ou se isso deixaria o projeto mais caro, mas vamos criar essa funcionalidade."

## Clarifications

### Session 2026-12-24

- Q: Como o usuário deve acionar a alternativa de foto com visão computacional quando o objetivo principal é economizar custos usando primeiro o QR Code do cupom fiscal? → A: Fluxo QR Code primeiro: o aplicativo abre sempre o leitor de QR Code fiscal (com opção de informar a chave de acesso de 44 dígitos) para consultar os dados da nota nos serviços fiscais estaduais/municipais; o fallback para envio de fotos com visão computacional (IA) só é acionado quando a consulta fiscal falhar/não for suportada ou quando o usuário acionar explicitamente "QR Code ilegível / sem QR Code".
- Q: Como devem funcionar os limites (cotas) de uso por usuário entre a leitura econômica por QR Code fiscal e o fallback por visão computacional (IA)? → A: Cota separada: leitura via QR Code fiscal com teto alto apenas anti-abuso (até 30 cupons/dia por usuário) e cota restrita de controle de custo exclusivamente para o fallback por visão computacional (até 3 cupons/dia e 15/mês por usuário), sem descontar falhas técnicas.
- Q: Como cada estado (e município) brasileiro possui seu próprio portal fiscal (alguns inclusive com verificação humana/CAPTCHA ou layouts distintos), qual deve ser a cobertura de consultas fiscais diretas na v1? → A: Cobertura incremental por estado/município: consulta direta via QR Code para os estados prioritários habilitados na v1 (com adaptadores extensíveis para adicionar novas UFs/municípios), oferecendo fallback transparente para visão computacional quando a UF ainda não estiver integrada, o portal estiver indisponível ou exigir verificação humana interativa.
- Q: Caso um usuário escaneie um cupom fiscal antigo (por exemplo, de uma compra feita há semanas ou meses), como o sistema deve tratar esse cupom em relação ao histórico de inflação (`007`) e aos pontos do ranking (`004`)? → A: Permitir importar cupons emitidos há até 12 meses para enriquecer o histórico pessoal e a inflação (usando a data real da compra, sem sobrescrever o último preço mais recente), rejeitando cupons com mais de 12 meses e atribuindo pontos no ranking (`004-points-ranking`) apenas para cupons emitidos há até 7 dias.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Escanear QR Code do cupom fiscal (com fallback para foto por visão computacional) para extrair itens e preços (Priority: P1)

Como usuário autenticado do Guia de Mercado que acabou de passar no caixa, quero escanear primeiramente o **QR Code do meu cupom fiscal** para consultar automaticamente os dados estruturados da nota nos serviços fiscais estaduais ou municipais (com custo mínimo) — recorrendo à foto com **visão computacional (IA)** somente quando a consulta fiscal não for possível — para importar supermercado, data, itens e preços sem digitação manual.

**Why this priority**: É a espinha dorsal econômica e funcional da leitura de cupons: direciona a grande maioria dos cupons brasileiros para a consulta estruturada pelo QR Code (mais barata e precisa) e aciona visão computacional apenas nos casos de exceção.

**Independent Test**: Pode ser testada integralmente escaneando um QR Code fiscal válido (ou informando a chave de acesso de 44 dígitos) e verificando a consulta estruturada dos itens e preços; e simulando falha/indisponibilidade do portal fiscal ou acionando "QR Code ilegível / sem QR Code", verificando a transição controlada para captura de 1 a 5 fotos via visão computacional.

**Acceptance Scenarios**:

1. **Given** que o usuário autenticado acessa "Escanear cupom fiscal" em dispositivo móvel, **When** o leitor de câmera abre no modo **QR Code** (com opção alternativa para informar a chave de acesso de 44 dígitos) e reconhece um QR Code fiscal válido, **Then** o sistema consulta os dados da nota no serviço fiscal estadual/municipal correspondente e extrai automaticamente o supermercado, a data da compra, a chave fiscal e a lista estruturada de itens com preços (por item ou por kg) e códigos EAN quando disponíveis.
2. **Given** que a consulta pelo QR Code fiscal não pôde ser concluída (ex.: portal fiscal temporariamente indisponível, estado ainda não suportado ou exigência de verificação humana interativa no portal) ou o usuário aciona explicitamente "QR Code ilegível / sem QR Code", **When** confirma continuar por foto, **Then** o sistema oferece o fluxo de fallback por **visão computacional (IA)**, permitindo enviar de 1 a 5 fotos nítidas do cupom (câmera ou galeria) e consolidando os itens sem duplicar linhas na sobreposição entre fotos.
3. **Given** que os itens foram extraídos (via consulta fiscal por QR Code ou via fallback de visão computacional) contendo descrições abreviadas de caixa (ex.: `LEITE COND MOCA 395G` ou `BANANA PRATA KG`), **When** o processamento é concluído, **Then** o sistema sugere automaticamente a correspondência com produtos já existentes no catálogo (`001-product-registration`, priorizando correspondência exata por EAN quando presente na nota e usando correspondência inteligente pela descrição nos demais casos) e classifica cada item por nível de confiança (`Alta confiança`, `Revisar sugestão` ou `Não identificado`).
4. **Given** que o usuário recusa permissão de câmera no aparelho, **When** acessa "Escanear cupom fiscal", **Then** o sistema explica como habilitar a câmera e mantém disponíveis imediatamente a digitação/colagem da chave fiscal de 44 dígitos e (quando aplicável) o envio de fotos do cupom a partir da galeria.

---

### User Story 2 - Revisar, ajustar correspondências e confirmar importação dos preços do cupom (Priority: P1)

Como usuário do Guia de Mercado, quero revisar os itens, vínculos com o catálogo e valores identificados pela IA antes de salvá-los, podendo corrigir qualquer preço mal lido, trocar ou vincular um produto não identificado e descartar itens irrelevantes, para garantir que apenas preços precisos entrem no meu histórico e na base geral.

**Why this priority**: Cupons fiscais amassados, desbotados ou com abreviações podem gerar leituras imprecisas; uma etapa rápida de revisão humana antes da gravação garante alta qualidade de dados para preços (`003`), pontos (`004`) e inflação (`007`).

**Independent Test**: Pode ser testada com um resultado extraído contendo itens de alta confiança, itens com sugestão incerta e itens não identificados, verificando a edição de preço, a vinculação manual a um produto do catálogo, a exclusão de uma linha e a confirmação final com atualização de histórico de preços, pontuação e elegibilidade de avaliação do supermercado.

**Acceptance Scenarios**:

1. **Given** que a extração do cupom foi concluída, **When** a tela de revisão é apresentada em viewport móvel (a partir de 320px), **Then** o usuário vê no topo o supermercado identificado (podendo alterar ou selecionar o estabelecimento correto) e a data da compra (editável caso lida incorretamente), seguidos pelos itens extraídos agrupados ou sinalizados por status (`Pronto para salvar`, `Precisa de revisão`, `Não vinculado`).
2. **Given** que um item do cupom teve o preço lido com erro (ex.: `R$ 64,90` em vez de `R$ 6,49`) ou foi associado ao produto errado, **When** o usuário toca no item na tela de revisão, **Then** pode corrigir rapidamente o valor (por item ou por kg), alterar o produto vinculado buscando no catálogo (ou escaneando o EAN) ou remover aquela linha da importação.
3. **Given** que um item do cupom não foi encontrado automaticamente no catálogo, **When** o usuário seleciona esse item na revisão, **Then** pode vinculá-lo manualmente a um produto existente no catálogo, abrir o cadastro rápido de produto com EAN (`001-product-registration`) ou optar por ignorar aquele item (itens não vinculados a um produto do catálogo não entram no histórico compartilhado de preços nem na inflação).
4. **Given** que o usuário confirmou o supermercado, a data e revisou os itens desejados, **When** toca em "Confirmar e salvar preços", **Then** o sistema grava os registros de preço para todos os itens vinculados com valor válido usando a data da compra do cupom, atualiza o histórico de últimos produtos adquiridos (`003-shopping-list`) e os cálculos de inflação (`007-inflation-tracker`), atribui pontos elegíveis conforme `004-points-ranking` (com resumo total de pontos ganhos) e libera a elegibilidade para avaliar aquele supermercado (`005-supermarket-rating`).

---

### User Story 3 - Conciliar cupom fiscal com uma compra feita pela lista de compras (Priority: P2)

Como usuário do Guia de Mercado que utilizou uma lista de compras (`003-shopping-list`) no supermercado — mas deixou alguns itens sem preço na pressa ou comprou itens extras no caixa —, quero poder escanear o cupom fiscal diretamente a partir da compra em andamento ou recém-concluída para completar os preços automaticamente sem duplicar registros nem pontos.

**Why this priority**: Integra os dois fluxos naturais de uso (montar lista antes e escanear cupom no final), evitando trabalho duplicado para o usuário e registros redundantes na base de preços.

**Independent Test**: Pode ser testada iniciando o escaneamento do cupom a partir de uma lista `Em compra` (com alguns itens já marcados com preço, outros marcados sem preço e outros ainda pendentes), verificando o preenchimento automático dos preços ausentes, a detecção de itens já registrados na mesma compra sem duplicação de pontos e a inclusão opcional de itens extras presentes no cupom.

**Acceptance Scenarios**:

1. **Given** que o usuário está finalizando ou acabou de concluir uma lista de compras com check-in em um supermercado (`003-shopping-list` e `006-supermarket-checkin-gps`), **When** escolhe "Escanear cupom fiscal desta compra", **Then** o supermercado da revisão já vem pré-selecionado com o estabelecimento do check-in e os itens extraídos do cupom são conciliados automaticamente com os itens da lista.
2. **Given** que um produto da lista já havia sido concluído **sem preço** (ou ainda estava pendente) e aparece no cupom fiscal, **When** o usuário confirma a revisão, **Then** o item é marcado como concluído com o preço extraído do cupom e registra o preço/pontuação normalmente.
3. **Given** que um produto da lista já teve o preço registrado manualmente durante a mesma compra e também aparece no cupom fiscal, **When** a conciliação é exibida, **Then** o sistema sinaliza que o item já foi registrado na compra (permitindo manter o valor anterior ou atualizar para o valor exato do cupom) sem criar registro duplicado nem duplicar pontos (`004-points-ranking`).

---

### User Story 4 - Controlar limites de uso, lidar com cupons ilegíveis e proteger dados pessoais do cupom (Priority: P2)

Como responsável e usuário do Guia de Mercado, quero que o leitor de cupons evite reprocessamentos desnecessários do mesmo cupom, controle o volume de análises por usuário para manter os custos sustentáveis, oriente claramente quando a foto estiver ilegível e descarte dados pessoais sensíveis (como CPF) e imagens após o processamento, para manter o recurso confiável, econômico e seguro.

**Why this priority**: Endereça diretamente a preocupação levantada pelo usuário sobre custos operacionais de IA e protege a privacidade (LGPD) em documentos fiscais que frequentemente contêm CPF e dados de pagamento.

**Independent Test**: Pode ser testada enviando uma foto borrada/não-cupom (verificando orientação sem gravar lixo), tentando importar o mesmo cupom fiscal duas vezes (verificando detecção de cupom já importado), atingindo o limite diário/mensal de escaneamentos (verificando aviso amigável sem erro técnico) e confirmando que CPF/dados de cartão não aparecem nem são armazenados e que as imagens são descartadas após o fluxo.

**Acceptance Scenarios**:

1. **Given** que o usuário envia uma imagem borrada, cortada, muito escura ou que não é um cupom fiscal, **When** a análise não consegue identificar itens legíveis, **Then** o sistema informa claramente o problema com dicas objetivas (boa iluminação, cupom esticado, dividir em partes se longo) e permite fotografar novamente ou seguir manualmente sem consumir a confirmação de compra.
2. **Given** que o usuário já importou anteriormente um determinado cupom fiscal (identificado pela chave de acesso/número fiscal quando legível no cupom), **When** tenta importar o mesmo cupom novamente, **Then** o sistema detecta a duplicidade, impede a reimportação repetida e informa claramente que aquele cupom já foi registrado anteriormente.
3. **Given** que um usuário atingiu o limite operacional de leituras por **visão computacional** (3 cupons/dia ou 15/mês) — ou o teto anti-abuso diário de QR Code (30/dia) —, **When** tenta iniciar uma nova análise nesse método, **Then** o sistema exibe uma mensagem transparente informando quando a cota será renovada e oferece continuar usando o QR Code fiscal (quando disponível) ou o registro manual pela lista de compras (`003-shopping-list`).
4. **Given** que o cupom fiscal fotografado contém o CPF do consumidor ou dados parciais de cartão de pagamento, **When** o cupom é processado e a revisão é concluída ou cancelada, **Then** o sistema ignora completamente dados pessoais/financeiros do consumidor (nunca exibindo nem armazenando CPF ou dados de cartão) e descarta definitivamente as imagens do cupom logo após o término ou cancelamento da revisão.

---

### Edge Cases

- **Cupom com descontos por item ou desconto global no rodapé**: Quando um item tiver desconto explícito aplicado diretamente na linha do cupom, o sistema deve sugerir o preço líquido efetivamente pago por aquele item (ou sinalizar o valor para conferência rápida na revisão); descontos globais de programa de fidelidade no final do cupom não devem corromper os preços unitários individuais sem revisão.
- **Item vendido por peso (`kg`) no cupom fiscal**: Em cupons brasileiros, hortifrúti e açougue normalmente exibem peso comprado × valor por kg = total da linha (ex.: `0,850 KG x 7,99 = 6,79`). O mecanismo de IA deve extrair o **valor por kg (`R$ 7,99/kg`)** — e não o total da linha (`R$ 6,79`) — em total consistência com a regra de preço de `003-shopping-list` e `007-inflation-tracker`.
- **Item com quantidade maior que 1 no cupom fiscal**: Quando uma linha do cupom exibir `3 UN x 5,49 = 16,47`, o sistema deve extrair o **valor unitário do item (`R$ 5,49`)**, e não o total da linha (`R$ 16,47`), destacando para conferência caso o cupom não traga o preço unitário explícito.
- **Cupom fiscal antigo**: Cupons emitidos há mais de 12 meses devem ser rejeitados com aviso claro. Cupons emitidos entre **8 dias e 12 meses atrás** podem ser importados com a data real da compra para enriquecer o histórico pessoal e a inflação (`007-inflation-tracker`), sem substituir o "último valor vigente" caso já exista registro mais recente e sem atribuir pontos no ranking (`004-points-ranking`); apenas cupons emitidos há até **7 dias** são elegíveis para pontuação no ranking.
- **Indisponibilidade temporária do mecanismo de IA ou tempo limite excedido**: Se o serviço de análise por IA estiver indisponível ou demorar além do limite (ex.: > 30 segundos), o sistema deve exibir mensagem amigável com opção de tentar novamente mais tarde ou seguir pelo registro manual na lista de compras, sem descontar a cota de uso em caso de falha técnica.
- **Portal fiscal estadual/municipal indisponível, não suportado ou com verificação humana interativa**: Caso o QR Code aponte para um estado/município ainda não habilitado na consulta direta, o serviço público esteja fora do ar ou exija verificação humana interativa (sem tentar contorná-la), o sistema deve informar claramente o motivo e oferecer transição imediata para o fallback por foto com visão computacional (ou registro manual).
- **Imagem acima do tamanho suportado ou formato inválido**: Rejeitar arquivos fora de JPG/PNG/WebP ou acima de 10 MB por foto (otimizando/redimensionando automaticamente no dispositivo antes do envio quando aplicável para economizar dados móveis e custo de processamento).
- **Cancelamento no meio da revisão**: Se o usuário cancelar após editar campos na tela de revisão, solicitar confirmação antes de descartar e garantir remoção imediata das imagens temporárias do cupom.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST disponibilizar para usuários autenticados (com e-mail verificado, conforme `002-user-social-profile`) o fluxo de leitura de cupom fiscal com prioridade estrita ao **QR Code fiscal** (abrindo o leitor de QR Code como entrada principal e permitindo também informar/colar a chave de acesso fiscal de 44 dígitos), consultando os dados estruturados da nota nos serviços fiscais estaduais ou municipais correspondentes.
- **FR-002**: O sistema MUST acionar o mecanismo de **visão computacional (IA)** — aceitando de **1 a 5 imagens** do mesmo cupom (câmera ou galeria, JPG/PNG/WebP até 10 MB por imagem) — **somente como fallback** quando a consulta pelo QR Code/chave fiscal falhar, não estiver disponível/suportada para o estado/município da nota ou quando o usuário acionar explicitamente a opção "QR Code ilegível / sem QR Code", extraindo em ambos os métodos:
  - Identificação do **supermercado** (nome comercial e localização/endereço estruturado quando presente);
  - **Data da compra**;
  - **Chave de acesso / identificador fiscal** do cupom (exclusivamente para prevenção de importação duplicada);
  - **Relação de itens** contendo descrição da nota, código EAN (quando disponível), base de venda (`por item` ou `por kg`) e **valor unitário do item** (`R$`) ou **valor por kg** (`R$/kg`) — diferenciando o preço unitário/por kg do valor total multiplicado pela quantidade/peso da linha.
- **FR-003**: Após a extração, o sistema MUST realizar correspondência automática entre os itens extraídos do cupom e os produtos existentes no catálogo (`001-product-registration`, abrangendo produtos com EAN e produtos sem EAN cadastrados por administradores), atribuindo a cada item um indicador claro de confiança (`Alta confiança`, `Revisar sugestão` ou `Não identificado`) e consolidando linhas duplicadas oriundas de sobreposição entre múltiplas fotos do mesmo cupom.
- **FR-004**: Antes de gravar qualquer preço na base definitiva, o sistema MUST apresentar uma **tela de revisão obrigatória** onde o usuário pode:
  - Conferir ou alterar o supermercado selecionado (vinculando a um estabelecimento existente ou cadastrando rapidamente conforme `006-supermarket-checkin-gps`) e a data da compra;
  - Editar qualquer valor extraído (por item ou por kg);
  - Confirmar, alterar ou criar manualmente o vínculo de um item com um produto do catálogo (inclusive com atalho para cadastrar novo produto com EAN conforme `001-product-registration`);
  - Remover ou ignorar itens que não deseje importar.
- **FR-005**: Ao confirmar a revisão, o sistema MUST gravar os registros de preço válidos (`> R$ 0,00`) exclusivamente para os itens vinculados a produtos do catálogo naquele supermercado com a data da compra confirmada (aceitando cupons emitidos há até **12 meses** e rejeitando cupons mais antigos), integrando automaticamente:
  - O histórico de preços e últimos produtos adquiridos (`003-shopping-list`, sem sobrescrever o "último valor vigente" quando o cupom for anterior a um registro mais recente);
  - A atribuição de pontos elegíveis exclusivamente para cupons emitidos há até **7 dias**, respeitando integralmente as regras anti-abuso (24h por `(Usuário, Produto, Supermercado)` e teto de 100 registros pontuados/dia, conforme `004-points-ranking`);
  - A liberação de elegibilidade para avaliar o supermercado (`005-supermarket-rating`);
  - A atualização da Inflação Pessoal, Histórico por Produto e Inflação Geral (`007-inflation-tracker`).
- **FR-006**: O sistema MUST permitir iniciar o escaneamento de cupom fiscal tanto de forma avulsa ("Escanear cupom fiscal") quanto vinculado a uma lista de compras `Em compra` ou recém-concluída (`003-shopping-list`), conciliando itens já presentes na lista para preencher preços ausentes e evitar registros ou pontuações duplicadas.
- **FR-007**: O sistema MUST impedir a importação duplicada do mesmo cupom fiscal quando a chave de acesso / identificador fiscal já tiver sido confirmada anteriormente no sistema, informando claramente o usuário sem gravar registros repetidos.
- **FR-008**: Para manter os custos operacionais de IA previsíveis e sustentáveis sem restringir o uso do caminho econômico, o sistema MUST aplicar **cotas separadas** por usuário autenticado (horário oficial de Brasília):
  - **QR Code / portal fiscal**: teto amplo apenas anti-abuso (padrão inicial: até **30 cupons/dia** por usuário);
  - **Fallback por visão computacional (IA)**: cota restrita de controle de custo (padrão inicial: até **3 cupons/dia** e **15 cupons/mês** por usuário);
  sem descontar da cota tentativas que falharem por erro técnico do serviço e informando claramente a cota restante/renovação quando o limite for atingido.
- **FR-009**: O sistema MUST proteger a privacidade e dados pessoais (LGPD): MUST ignorar e nunca exibir nem armazenar CPF do consumidor, nome de titular ou dados de cartão/pagamento presentes no cupom fiscal, e MUST descartar permanentemente as imagens enviadas do cupom imediatamente após a conclusão ou cancelamento da revisão (ou expiração automática em até 24 horas caso a revisão seja abandonada).
- **FR-010**: O sistema MUST unificar o resultado dos dois métodos de extração (`QR Code / Portal Fiscal` e `Foto / Visão Computacional`) no mesmo formato de itens para a tela de revisão, suportando cobertura incremental por estado/município via adaptadores fiscais independentes (sem tentar contornar verificações humanas interativas de portais públicos) e acionando o fallback por visão computacional sempre que a consulta fiscal não estiver disponível para aquele documento.
- **FR-011**: O sistema MUST apresentar em todos os fluxos (captura, múltiplas fotos, análise em andamento, revisão por confiança, erro de legibilidade, cota atingida e confirmação) estados consistentes e acessíveis de carregamento, estado vazio, erro com ação de recuperação e sucesso, funcionando prioritariamente em dispositivos móveis (a partir de 320px, sem rolagem horizontal, alvos >= 44x44px, teclado numérico para edição de preços, navegação por teclado e conformidade WCAG 2.1 nível AA).

### Key Entities *(include if feature involves data)*

- **Sessão de Leitura de Cupom Fiscal (Receipt Scan Session)**: Representa uma análise temporária de cupom fiscal submetida por um usuário para extração e revisão antes da gravação definitiva.
  - Atributos principais: Identificador, Usuário, Método de Extração (`QR Code / Portal Fiscal` ou `Foto / Visão Computacional`), Lista de Compras Vinculada (opcional), Supermercado Sugerido/Confirmado, Data da Compra Extraída/Confirmada, Identificador Fiscal do Cupom (código único derivado da chave fiscal para evitar duplicidade, quando legível), Status (`Processando`, `Em revisão`, `Confirmado`, `Cancelado` ou `Falha`), Data/Hora de Criação e Prazo de Expiração das Imagens Temporárias (quando aplicável).
- **Item Extraído de Cupom (Extracted Receipt Item)**: Representa uma linha de item identificada a partir do cupom fiscal (via portal fiscal ou visão computacional) para conferência do usuário.
  - Atributos principais: Identificador, Sessão de Leitura, Descrição Impressa no Cupom, EAN Extraído (opcional), Produto de Catálogo Sugerido/Vinculado (opcional), Nível de Confiança (`Alta`, `Revisar` ou `Não identificado`), Base de Preço (`por item` ou `por kg`), Valor Unitário/por kg Extraído/Editado e Status na Revisão (`Incluído` ou `Ignorado`).
- **Cota de Escaneamento do Usuário (User Receipt Scan Quota)**: Controle de uso separado por método (`QR Code / Portal Fiscal` e `Foto / Visão Computacional`) para sustentabilidade financeira e proteção anti-abuso.
  - Atributos principais: Usuário, Contagem Diária de QR Code, Contagem Diária de Visão Computacional, Contagem Mensal de Visão Computacional (horário de Brasília) e Limites Vigentes.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Para cupons fiscais consultados via **QR Code / portal fiscal**, a extração e exibição da tela de revisão ocorrem em menos de 5 segundos sob rede móvel típica; no fallback por **visão computacional (IA)** para cupons nítidos com até 20 itens, o processamento conclui em menos de 15 segundos.
- **SC-002**: Em cupons fiscais legíveis, pelo menos 85% dos itens e seus respectivos valores unitários ou por kg são extraídos corretamente sem necessidade de redigitação manual, permitindo ao usuário revisar e confirmar uma compra de 15 itens em menos de 60 segundos.
- **SC-003**: 100% dos itens vendidos por peso (`kg`) ou em múltiplas unidades são normalizados para **valor por kg** ou **valor unitário** (nunca gravando o valor total multiplicado como preço unitário após a revisão).
- **SC-004**: 100% das tentativas de reimportar um cupom fiscal com chave fiscal já registrada são bloqueadas, e 100% das cotas diárias/mensais são aplicadas sem descontar falhas técnicas do serviço.
- **SC-005**: 0% de armazenamento de dados pessoais sensíveis do cupom (CPF ou dados de pagamento) e 100% de descarte das imagens do cupom após confirmação, cancelamento ou expiração de 24 horas.
- **SC-006**: Pelo menos 90% dos usuários conseguem escanear um cupom (por QR Code fiscal ou fallback por foto), revisar os itens destacados e confirmar a importação dos preços na primeira tentativa em telas móveis de 320px a 375px, sem instruções externas.

## Assumptions

- **Estratégia econômica QR Code primeiro + fallback por visão computacional (v1)**: Para minimizar drasticamente custos operacionais, o caminho principal é sempre a leitura do QR Code do cupom fiscal (ou chave de 44 dígitos) com consulta aos serviços fiscais estaduais/municipais. A visão computacional (IA) sobre fotos (até 5 fotos por cupom, com descarte imediato após a revisão) é acionada exclusivamente como fallback quando a consulta fiscal não for possível.
- **Revisão humana obrigatória antes da gravação (v1)**: Nenhum preço extraído do cupom (via portal fiscal ou visão computacional) é gravado automaticamente na base definitiva sem a revisão e confirmação explícita do usuário, protegendo a integridade do histórico de preços (`003`), ranking (`004`) e inflação (`007`).
- **Vinculação ao catálogo de produtos**: Apenas itens confirmados e vinculados a produtos do catálogo (`001-product-registration`, com EAN ou sem EAN cadastrado por administrador) geram registros de preço compartilhados, pontos e impacto na inflação; itens não vinculados podem ser cadastrados com EAN pelo usuário ou ignorados na revisão.
- **Documentos fiscais suportados e cobertura incremental por UF (v1)**: Focado nos formatos padrão de cupom fiscal de supermercado no Brasil (NFC-e / SAT / cupom de caixa impresso em bobina térmica). A consulta direta por QR Code inicia com os estados prioritários habilitados na v1 e expande incrementalmente para novas UFs/municípios; em estados ainda não integrados ou diante de indisponibilidade/verificação humana no portal público, o usuário segue imediatamente pelo fallback por foto com visão computacional.
- **Privacidade e LGPD**: A leitura visa exclusivamente supermercado, data, chave de controle contra duplicidade e itens/preços; CPF do comprador e dados de meios de pagamento são explicitamente ignorados e descartados junto com as imagens após a revisão.
- **Acesso autenticado**: Alinhado a `002-user-social-profile`, o escaneamento de cupons fiscais exige sessão autenticada com e-mail verificado.
