# Feature Specification: Inflação Pessoal, Histórico de Preços por Produto e Inflação Geral (Metodologia IBGE)

**Feature Branch**: `007-inflation-tracker`

**Created**: 2026-12-24

**Status**: Draft

**Input**: User description: "Funcionalidade para o usuário consultar sua inflação pessoal, exibindo o histórico de preços pago pelo mesmo produto e um calculo de inflação percentual ponderado para todos os produtos que ele registra preço. Também exibir a inflação geral da base de todos os usuários. Aplique a metodologia de calculo utilizada pelo IBGE, mas agora com os dados do sistema"

## Clarifications

### Session 2026-12-24

- Q: Para o filtro de região (além de cidade e supermercado), qual estrutura geográfica o sistema deve utilizar para classificar os supermercados na v1? → A: Hierarquia brasileira padronizada: Macrorregião / Estado (UF) → Cidade → Bairro → Supermercado (com `UF`, `Cidade` e `Bairro` estruturados na entidade `Supermercado`, derivando automaticamente a macrorregião a partir da UF).
- Q: Os filtros por Região/Estado (UF), Cidade, Bairro e Supermercado devem ser aplicáveis tanto à Inflação Pessoal quanto à Inflação Geral (e ao histórico do produto), ou apenas à Inflação Geral da comunidade? → A: Aplicáveis a ambos: o usuário pode filtrar tanto a Inflação Geral quanto a Inflação Pessoal e o Histórico de Preços por Produto por Macrorregião/Estado (UF), Cidade, Bairro ou Supermercado específico.
- Q: Quando alguém filtrar a Inflação Geral por um recorte muito específico (como um único supermercado pequeno ou um bairro onde poucas pessoas registraram preços), qual critério mínimo deve existir para exibir o índice agregado? → A: Exibir o índice sempre que houver >= 2 meses comparáveis (sempre 100% anônimo), mostrando aviso transparente de "Amostra reduzida" quando o recorte filtrado tiver menos de 5 produtos ou menos de 3 usuários distintos.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Consultar inflação pessoal ponderada pela metodologia IBGE (Priority: P1)

Como usuário autenticado do Guia de Mercado, quero consultar minha inflação pessoal calculada a partir dos preços que eu mesmo registrei no aplicativo — ponderada pela composição da minha cesta seguindo a metodologia do IBGE — com visão mensal, acumulada e detalhada por categoria de supermercado, para entender o real impacto da variação de preços no meu bolso.

**Why this priority**: É a entrega central de valor analítico pessoal pedida pelo usuário: traduz os registros de preços feitos nas compras (`003-shopping-list`) em um índice de inflação pessoal fiel à metodologia do IBGE.

**Independent Test**: Pode ser testada integralmente com um usuário possuindo registros de preços em dois ou mais meses consecutivos para produtos de categorias distintas, validando o cálculo exato da média geométrica por produto, a ponderação pela cesta do usuário (Laspeyres modificado), o encadeamento multiplicativo nos períodos acumulados, a abertura por categoria e o estado orientativo quando ainda não há dados suficientes.

**Acceptance Scenarios**:

1. **Given** que o usuário autenticado possui registros válidos de preços em pelo menos dois meses distintos para produtos do catálogo (`003-shopping-list`), **When** acessa a tela "Minha Inflação" em dispositivo móvel (a partir de 320px), **Then** o sistema exibe seu índice percentual ponderado de inflação pessoal no período padrão (**Últimos 12 meses** ou desde o primeiro mês disponível caso o histórico seja menor), acompanhado da variação do último mês fechado, do número de produtos considerados na cesta e de um gráfico/tabela da evolução mensal.
2. **Given** que o usuário está na tela "Minha Inflação", **When** alterna o período de consulta entre **Último mês**, **Últimos 3 meses**, **Últimos 6 meses**, **Últimos 12 meses** e **Acumulado no ano**, e/ou aplica filtros por **Macrorregião / Estado (UF)**, **Cidade**, **Bairro** ou **Supermercado específico**, **Then** o sistema recalcula e exibe o índice acumulado por encadeamento multiplicativo considerando apenas os registros do recorte selecionado, com sinal claro de alta (`+`), queda (`-`) ou estabilidade (`0,00%`).
3. **Given** que a cesta do usuário possui produtos em diferentes categorias de supermercado (ex.: Mercearia, Frios e Laticínios, Hortifrúti, Limpeza), **When** visualiza o detalhamento por categoria, **Then** o sistema exibe cada categoria presente na sua cesta com seu peso percentual aproximado na cesta pessoal, sua variação percentual no período e o destaque das maiores altas e maiores quedas individuais.
4. **Given** que o usuário acabou de entrar no aplicativo ou só possui registros de preços em um único mês (sem base comparativa entre meses), **When** abre "Minha Inflação", **Then** o sistema apresenta um estado orientativo explicando que são necessários registros em pelo menos 2 meses para calcular a inflação pessoal, indicando o progresso atual e mantendo visível a Inflação Geral da plataforma.

---

### User Story 2 - Consultar histórico de preços pagos pelo mesmo produto (Priority: P1)

Como usuário autenticado do Guia de Mercado, quero consultar o histórico completo dos preços que paguei pelo mesmo produto ao longo do tempo (com datas, supermercados e variação percentual), para acompanhar se determinado item ficou mais caro ou mais barato e identificar em qual supermercado paguei melhor.

**Why this priority**: Complementa o índice agregado permitindo ao usuário auditar e explorar a variação real de cada produto específico que ele compra com frequência.

**Independent Test**: Pode ser testada selecionando um produto com múltiplos registros de preço em datas e supermercados diferentes (a partir da tela de Inflação Pessoal ou dos detalhes do produto em `001-product-registration`), verificando a linha do tempo cronológica de preços pagos, menor/maior valor, variação percentual acumulada e comparação opcional com a média geral da comunidade.

**Acceptance Scenarios**:

1. **Given** que o usuário registrou preços em datas diferentes para o mesmo produto do catálogo (com EAN ou sem EAN cadastrado por administrador), **When** abre o "Histórico de preços" desse produto (via tela de Inflação ou via detalhes do produto), **Then** o sistema exibe a evolução visual e a lista cronológica dos preços pagos pelo usuário (valor em `R$` ou `R$/kg`, data e nome do supermercado onde foi registrado), destacando o menor preço pago, o maior preço pago, o último preço e a variação percentual no período, permitindo filtrar por **Região/UF**, **Cidade**, **Bairro** ou **Supermercado específico**.
2. **Given** que o usuário registrou o mesmo produto mais de uma vez dentro do mesmo mês, **When** visualiza a variação mensal do produto, **Then** o preço mensal consolidado do produto corresponde à **média geométrica** dos registros válidos daquele mês (seguindo o nível elementar da metodologia IBGE), mantendo todos os registros individuais visíveis no histórico detalhado.
3. **Given** que existem preços registrados pela comunidade para o mesmo produto no mesmo período, **When** o usuário ativa ou visualiza a comparação com a base geral na tela do produto, **Then** o sistema exibe a curva/referência da média geométrica mensal da comunidade de forma agregada e anônima ao lado dos seus próprios preços pagos.
4. **Given** que o usuário nunca registrou preço para um produto consultado no catálogo, **When** abre o histórico do produto, **Then** visualiza claramente que ainda não possui registros pessoais para aquele item, podendo ver a evolução agregada da comunidade quando houver base suficiente.

---

### User Story 3 - Consultar inflação geral da base de todos os usuários e comparar com a inflação pessoal (Priority: P1)

Como usuário do Guia de Mercado, quero consultar a inflação geral calculada sobre os registros de preços de toda a base de usuários (aplicando a mesma metodologia do IBGE) e compará-la lado a lado com minha inflação pessoal, para saber se minhas compras estão subindo mais ou menos do que a média geral dos supermercados.

**Why this priority**: Atende diretamente à segunda metade do pedido e entrega referência coletiva confiável mesmo para usuários novos ou para benchmarking de economia pessoal.

**Independent Test**: Pode ser testada com registros de preços de múltiplos usuários (incluindo valores extremos/erros de digitação simulados para validar a crítica estatística de valores atípicos e registros de perfis privados para validar anonimato), verificando o cálculo ponderado da inflação geral, a comparação lado a lado com a inflação pessoal e a abertura por categoria.

**Acceptance Scenarios**:

1. **Given** que a plataforma possui registros de preços de usuários em pelo menos dois meses, **When** o usuário acessa a seção de Inflação Geral (ou o comparativo na tela de Inflação), **Then** o sistema exibe o índice percentual ponderado geral da comunidade no período selecionado (calculado pela metodologia IBGE sobre toda a base válida), a evolução mensal e o detalhamento por categoria de supermercado, com filtros hierárquicos por **Macrorregião / Estado (UF)**, **Cidade**, **Bairro** e **Supermercado específico** (incluindo atalhos para os supermercados favoritos do usuário).
2. **Given** que o usuário autenticado possui inflação pessoal calculável no período selecionado, **When** visualiza o painel comparativo, **Then** o sistema exibe lado a lado **Sua Inflação Pessoal** e a **Inflação Geral do Guia de Mercado** no mesmo período (com a diferença em pontos percentuais, ex.: `-0,58 p.p. abaixo da média geral`) e o comparativo por categoria.
3. **Given** que um usuário digitou por engano um preço absurdamente distorcido (por exemplo, `R$ 599,00` para um leite cujo preço mediano no mês é `R$ 5,99`), **When** o sistema calcula a Inflação Geral da comunidade, **Then** o mecanismo de crítica estatística de preços exclui esse valor atípico do cálculo agregado para evitar distorção do índice geral.
4. **Given** que perfis privados (`002-user-social-profile`) registraram preços durante suas compras, **When** a Inflação Geral é exibida, **Then** esses preços contribuem normalmente para o cálculo estatístico de forma 100% agregada e anônima, sem expor identidade de nenhum usuário individual.

---

### User Story 4 - Consultar transparência da metodologia IBGE e composição da cesta (Priority: P2)

Como usuário do Guia de Mercado, quero entender de forma simples como minha inflação pessoal e a inflação geral são calculadas segundo a metodologia do IBGE e quais pesos foram atribuídos aos meus produtos e categorias, para confiar nos números apresentados.

**Why this priority**: Índices ponderados podem diferir da média aritmética simples; explicar claramente a metodologia IBGE (média geométrica, pesos da cesta, Laspeyres modificado e encadeamento multiplicativo) gera credibilidade e educa o usuário.

**Independent Test**: Pode ser testada abrindo o resumo "Como calculamos (Metodologia IBGE)" na tela de Inflação e verificando a apresentação clara das etapas de cálculo, da composição de pesos das categorias e do tamanho da amostra (quantidade de produtos e registros) usada no período exibido.

**Acceptance Scenarios**:

1. **Given** que o usuário está na tela de Inflação Pessoal ou Inflação Geral, **When** aciona "Como calculamos (Metodologia IBGE)", **Then** o sistema exibe em linguagem clara e acessível o resumo do método: média geométrica mensal por produto, ponderação por relevância de gasto na cesta (fórmula de Laspeyres modificado com atualização mensal de pesos), encadeamento multiplicativo de meses acumulados e tratamento de meses sem compra e valores atípicos.
2. **Given** que o usuário consulta um período específico de inflação, **When** visualiza o resumo estatístico do período, **Then** o sistema informa claramente a quantidade de produtos e registros de preço considerados naquele cálculo (indicando baixa representatividade caso a amostra da inflação pessoal seja muito pequena, ex.: menos de 5 produtos).

---

### Edge Cases

- **Produto comprado de forma esporádica (meses intermediários sem registro)**: Quando um produto presente na cesta ativa do usuário (ou da comunidade) não possui registro em um determinado mês intermediário, o sistema deve aplicar **repetição/imputação limitada** (mantendo o último preço médio geométrico observado por até **3 meses consecutivos** sem coleta; se permanecer sem registro além de 3 meses, sai temporariamente da cesta ativa até voltar a ser comprado), garantindo que variações reais de itens comprados a cada 2 ou 3 meses sejam capturadas sem travar o cálculo mensal.
- **Unidade de venda diferente (`R$` por item vs `R$/kg`)**: Cada produto do catálogo possui sua base de preço padronizada (`por item` ou `por kg`, conforme `001` e `003`); o cálculo de relativos de preço compara sempre observações do mesmo produto na mesma base, nunca misturando itens diferentes ou itens avulsos de texto livre (que ficam fora do cálculo de inflação).
- **Novo produto adicionado pela primeira vez no mês atual**: Um produto cujo primeiro registro histórico ocorre no mês $t$ não possui base em $t-1$, portanto entra na composição de pesos para os meses seguintes a partir de $t$ sem gerar variação artificial no mês da estreia.
- **Valores atípicos (erros de digitação) na Inflação Geral vs Inflação Pessoal**: Na Inflação Geral, registros estatisticamente extremos (por exemplo, preço superior a 3× ou inferior a 1/3 da mediana do produto no mês, quando houver amostra comparável) devem ser descartados pela crítica de preços; na Inflação Pessoal, registros potencialmente discrepantes devem ser sinalizados discretamente no histórico do produto com opção de o usuário revisitar/corrigir seu registro caso tenha errado a digitação.
- **Exclusão ou desfazer conclusão de item em compra (`003-shopping-list`)**: Se o usuário desfizer um item durante uma compra em andamento ou editar o preço informado, o histórico do produto e os índices de inflação devem refletir apenas os preços válidos mantidos.
- **Deflação (variação negativa) e variação zero**: Quedas de preço devem ser exibidas corretamente com sinal negativo (ex.: `-1,45%`), diferenciando visualmente alta, queda e estabilidade com texto/ícones acessíveis (não dependendo apenas de cor).
- **Mês corrente ainda em aberto**: Quando o período selecionado incluir o mês calendário atual ainda em andamento, o sistema deve indicar claramente que os dados do mês atual são parciais ("parcial do mês atual") e atualizados conforme novos preços forem registrados.
- **Recorte filtrado com poucos dados ou sem base comparável**: Quando um filtro por Região/UF, Cidade, Bairro ou Supermercado resultar em menos de 2 meses comparáveis, o sistema deve exibir estado orientativo claro oferecendo limpar/ampliar o filtro; quando houver >= 2 meses comparáveis mas amostra pequena (menos de 5 produtos ou menos de 3 contribuintes distintos na Inflação Geral), deve exibir o índice mantendo anonimato total com aviso discreto de "Amostra reduzida".
- **Conectividade instável**: Em caso de falha de rede ao carregar os índices ou histórico de preços, exibir estado de erro amigável com botão de nova tentativa sem travar a navegação.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST calcular a **Inflação Pessoal** de cada usuário autenticado utilizando exclusivamente os registros válidos de preços (`> R$ 0,00`) realizados pelo próprio usuário em produtos do catálogo (`001-product-registration` e `003-shopping-list`, abrangendo produtos com EAN e produtos sem EAN cadastrados por administradores, excluindo itens avulsos de texto livre).
- **FR-002**: O sistema MUST calcular a **Inflação Geral da Plataforma** utilizando todos os registros válidos de preços de produtos do catálogo de toda a base de usuários (incluindo usuários com perfil `Privado`, de forma estritamente agregada e anônima), aplicando crítica estatística para excluir valores atípicos extremos (preços fora do intervalo de `1/3` a `3×` da mediana mensal do produto quando houver ao menos 3 registros comparáveis no mês) antes da agregação.
- **FR-003**: Tanto a Inflação Pessoal quanto a Inflação Geral MUST seguir a **metodologia de cálculo do IBGE (SNIPC / IPCA)** adaptada aos dados do sistema, compreendendo estritamente as seguintes etapas matemáticas:
  1. **Nível elementar (índice de Jevons / média geométrica)**: para cada produto $i$ no mês $t$ (horário oficial de Brasília), calcular o preço médio mensal $P_{i,t}$ pela **média geométrica** dos registros válidos do produto no mês e obter o relativo mensal $R_{i,t} = P_{i,t} / P_{i,t-1}$;
  2. **Tratamento de ausência temporária de coleta**: caso um produto ativo na cesta não possua registro no mês $t$, aplicar repetição do último preço médio mensal observado por no máximo **3 meses consecutivos** (gerando relativo $1,00$ durante a ausência e capturando a variação real quando voltar a ser registrado dentro da janela; após 3 meses sem registro, o produto deixa a cesta ativa até novo registro);
  3. **Ponderação da cesta (Laspeyres modificado / encadeado)**: determinar o peso inicial $w_{i}$ de cada produto na cesta a partir da sua participação proporcional no gasto estimado observado no sistema (frequência de registros × preço médio do produto sobre o total da cesta na janela de referência de até 12 meses, normalizado para soma igual a `100%`), atualizando mensalmente os pesos pela fórmula de Laspeyres modificado ($w_{i,t} = \frac{w_{i,t-1} \cdot R_{i,t}}{\sum_j w_{j,t-1} \cdot R_{j,t}}$) e calculando o índice mensal agregado $I_t = \sum_i w_{i,t-1} \cdot R_{i,t}$ (e variação mensal $\pi_t = (I_t - 1) \times 100\%$);
  4. **Agregação por categoria e índice geral**: calcular de forma consistente os subíndices mensais de cada categoria de supermercado (agregando os produtos da categoria com seus pesos normalizados) e o índice geral a partir do mesmo sistema de pesos;
  5. **Acumulado multi-mês (encadeamento multiplicativo)**: calcular variações acumuladas em qualquer período de $n$ meses exclusivamente pelo produto encadeado $\left(\prod_{k=1}^{n} (1 + \pi_k) - 1\right) \times 100\%$, nunca por soma simples de percentuais mensais.
- **FR-004**: O sistema MUST permitir consultar a Inflação Pessoal e a Inflação Geral nos seguintes recortes combináveis:
  - **Período**: **Último mês**, **Últimos 3 meses**, **Últimos 6 meses**, **Últimos 12 meses** (padrão) e **Acumulado no ano**, indicando claramente quando o mês corrente estiver em estado parcial;
  - **Recorte geográfico e de estabelecimento**: **Geral (todos)** [padrão], **Macrorregião brasileira** (derivada automaticamente da UF: Norte, Nordeste, Centro-Oeste, Sudeste, Sul), **Estado (UF)**, **Cidade**, **Bairro** e **Supermercado específico** (com atalho rápido para os supermercados favoritos do usuário em `002-user-social-profile`).
- **FR-005**: O sistema MUST exibir na tela de Inflação:
  - Índice percentual acumulado no período selecionado (formatado com 2 casas decimais no padrão brasileiro, ex.: `+4,82%` ou `-1,15%`);
  - Comparação lado a lado entre **Inflação Pessoal** e **Inflação Geral** no mesmo período (com diferença em pontos percentuais);
  - Série histórica da evolução mês a mês;
  - Detalhamento por **categoria de supermercado** (peso percentual na cesta e variação percentual no período);
  - Destaques dos produtos com **maiores altas** e **maiores quedas** no período.
- **FR-006**: O sistema MUST disponibilizar a consulta de **Histórico de Preços por Produto** (acessível tanto pela tela de Inflação quanto pelos detalhes de um produto em `001-product-registration`), exibindo em ordem cronológica os preços pagos pelo usuário para aquele mesmo produto (valor em `R$` ou `R$/kg`, data e supermercado), menor preço, maior preço, último preço, variação percentual acumulada, filtros combináveis por período e recorte geográfico/supermercado (`Macrorregião/UF`, `Cidade`, `Bairro`, `Supermercado`) e referência opcional da média geométrica mensal da comunidade no mesmo recorte.
- **FR-007**: O sistema MUST exibir uma seção clara **"Como calculamos (Metodologia IBGE)"** explicando de forma acessível as regras do cálculo (média geométrica, ponderação pela cesta, atualização mensal de pesos, encadeamento multiplicativo e crítica de valores atípicos) e informando a quantidade de produtos e registros considerados na amostra do período e recorte visualizados, exibindo aviso discreto de **Amostra reduzida** sempre que o recorte considerar menos de 5 produtos (na Inflação Pessoal ou Geral) ou menos de 3 contribuintes distintos (na Inflação Geral filtrada), mantendo sempre 100% de anonimato.
- **FR-008**: O sistema MUST exigir sessão autenticada (com e-mail verificado, conforme `002-user-social-profile`) para consultar a Inflação Pessoal e o histórico pessoal de preços pagos, e MUST permitir a consulta da Inflação Geral agregada da plataforma em modo leitura também para visitantes não autenticados (preservando anonimato total dos contribuintes e convidando ao login para ver a inflação pessoal).
- **FR-009**: O sistema MUST apresentar em todas as visualizações (painel de inflação, gráficos/tabelas mensais, detalhamento por categoria, histórico de produto e explicação metodológica) estados consistentes e acessíveis de carregamento, estado vazio/dados insuficientes (ex.: menos de 2 meses de histórico pessoal), erro com ação de recuperação e sucesso, com design mobile-first (a partir de 320px, sem rolagem horizontal, alvos >= 44x44px, diferenciação visual de alta/queda sem depender exclusivamente de cor, alternativa textual/tabular para gráficos e conformidade WCAG 2.1 nível AA).

### Key Entities *(include if feature involves data)*

- **Série Mensal de Preço de Produto (Monthly Product Price Series)**: Consolidação mensal dos registros válidos de preço de um produto (escopo pessoal de um usuário ou escopo geral da comunidade).
  - Atributos principais: Escopo (`Pessoal` com Usuário ou `Geral`), Produto (identificador de catálogo), Categoria do Produto, Mês de Referência (`AAAA-MM`), Preço Médio Geométrico Mensal, Quantidade de Registros Válidos, Relativo Mensal ($R_{i,t}$) e Indicador de Origem (`Coletado` ou `Imputado por repetição`).
- **Índice de Inflação Calculado (Inflation Index Snapshot)**: Resultado consolidado da aplicação da metodologia IBGE para um escopo, recorte geográfico/estabelecimento e período.
  - Atributos principais: Escopo (`Pessoal` ou `Geral`), Recorte Geográfico/Estabelecimento (`Todos`, `Macrorregião`, `UF`, `Cidade`, `Bairro` ou `Supermercado`), Mês/Período de Referência, Variação Percentual Mensal, Variação Percentual Acumulada (encadeada), Peso e Variação por Categoria de Supermercado, Quantidade de Produtos na Cesta Ativa, Quantidade de Registros na Amostra e Indicador de Mês Parcial.
- **Supermercado (Supermarket)** *(referência estendida sobre `002`, `003`, `005` e `006`)*: Para suportar o filtro hierárquico de inflação, os estabelecimentos possuem atributos estruturados de localização brasileira: `Estado (UF)` (com derivação automática de `Macrorregião`), `Cidade` e `Bairro` (opcional).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% dos cálculos de média geométrica mensal, ponderação por Laspeyres modificado, subíndices por categoria e encadeamento multiplicativo produzem resultados matematicamente exatos (tolerância <= 0,01 ponto percentual por arredondamento de exibição) verificáveis contra cenários de referência da metodologia IBGE.
- **SC-002**: 100% dos registros de preço atípicos extremos (fora de `1/3` a `3×` da mediana mensal com amostra >= 3) são filtrados do cálculo da Inflação Geral, e 0% de dados identificáveis de usuários individuais são expostos na Inflação Geral.
- **SC-003**: A tela de Inflação (comparativo pessoal × geral, série mensal e detalhamento por categoria) e a tela de Histórico de Preços por Produto carregam em menos de 1,5 segundo de tempo de resposta percebido para bases com até 500.000 registros de preço sob rede móvel típica.
- **SC-004**: Alternar o período de análise (`Último mês`, `3M`, `6M`, `12M`, `No ano`), o recorte geográfico/supermercado (`Região/UF`, `Cidade`, `Bairro`, `Supermercado`) ou a visão por categoria entrega resposta visual imediata em menos de 100 milissegundos, e a tela inicial carrega em até 2,5 segundos em dispositivos móveis intermediários sem deslocamentos inesperados de layout.
- **SC-005**: Pelo menos 90% dos usuários conseguem interpretar sua taxa de inflação pessoal, compará-la com a inflação geral e consultar o histórico de preços pagos por um produto específico na primeira visita em telas de 320px a 375px, sem instruções externas.

## Assumptions

- **Adaptação fiel da metodologia IBGE aos dados do sistema**: Como o Guia de Mercado registra o preço unitário ou por kg sem exigir a quantidade comprada (`003-shopping-list`), a ponderação equivalente à POF do IBGE é derivada diretamente dos dados observados no sistema: para cada produto na cesta (pessoal ou geral), o peso inicial é proporcional à soma de `frequência de registros × preço médio` na janela de referência (até 12 meses), normalizada para `100%`, com atualização dinâmica mensal dos pesos via fórmula de Laspeyres modificado.
- **Janela de repetição para compras não mensais (v1)**: Para evitar distorção em cestas pessoais onde muitos produtos são comprados a cada 2 ou 3 meses, aplica-se repetição do último preço médio mensal por até **3 meses consecutivos** sem registro antes de retirar o produto temporariamente da cesta ativa.
- **Inflação focada em produtos de supermercado (v1)**: O índice mede exclusivamente a inflação da cesta de produtos de supermercado registrados no Guia de Mercado (excluindo itens avulsos de texto livre e categorias externas ao supermercado como habitação, transporte ou saúde que compõem o IPCA nacional completo).
- **Sem importação da série oficial externa do IBGE na v1**: A funcionalidade aplica a *metodologia de cálculo* do IBGE sobre os dados internos do sistema (pessoal e geral), conforme solicitado; importar a série oficial externa do IPCA nacional do IBGE como terceira linha de comparação fica fora do escopo da v1.
- **Fuso horário de fechamento mensal**: O agrupamento de registros por mês calendário (`AAAA-MM`) utiliza o horário oficial de Brasília, consistente com `004-points-ranking`.
- **Critério mínimo para exibir índice**: Exige-se pelo menos 2 meses com base comparável de produtos para apresentar variação percentual (exibindo estado orientativo claro quando houver menos de 2 meses de dados).
- **Padronização geográfica de supermercados**: A macrorregião (`Norte`, `Nordeste`, `Centro-Oeste`, `Sudeste`, `Sul`) é derivada automaticamente da sigla do Estado (`UF`) do supermercado, garantindo consistência com o padrão IBGE sem exigir entrada extra do usuário.
