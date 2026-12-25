# Manual da Marca, Voz e Design System — Guia de Supermercados

> **Instrução para o Agente de Desenvolvimento:** Este documento é a **fonte única de verdade** para interface, cores, tipografia, componentes e copywriting (UX Writing) do projeto **Guia de Supermercados**. Todas as telas, componentes, estados vazios, botões e mensagens devem seguir estritamente as regras abaixo.
>
> * **Stack:** Next.js (App Router) + Tailwind CSS + Supabase.
> * **Plataforma:** Web **Mobile-First** (largura base `360px` a `430px`, centralizada em desktop quando aplicável).
> * **Tema:** Apenas **Modo Claro** (Light Mode). Não implementar modo escuro.
> * **Idioma:** **100% Português do Brasil**. É proibido usar termos em inglês na interface do usuário.

---

## 1. Essência da Marca

### Conceito Visual: "Mercado de Bairro"

Uma estética acolhedora, limpa, prática e geométrica — inspirada na clareza de mercearias modernas e feiras de bairro, fugindo totalmente da poluição visual de encartes tradicionais de supermercado.

### Proposta de Valor

> **"Sua lista de compras com o preço real antes de sair de casa."**

### Pilares da Marca

1. **Praticidade:** Resolver a lista de compras em segundos, com uma mão só, enquanto o usuário empurra o carrinho.
2. **Transparência:** Mostrar o preço real, a origem (qual mercado) e há quanto tempo aquele valor foi atualizado.
3. **Economia Direta:** Destacar o menor preço e a economia acumulada sem exageros visuais.
4. **Simplicidade (Referência: Bring):** Pouca fricção, toques grandes, hierarquia limpa e foco total nos itens.

---

## 2. Voz da Marca e UX Writing

### Personalidade

* **Direta e enxuta:** Frases curtas. Sem rodeios, sem texto decorativo.
* **Parceira prática:** Ajuda o usuário a decidir rápido sem parecer robótica nem excessivamente informal.
* **Sem jargões:** Fala a língua de quem faz compras no dia a dia.

### Regras de Ouro de Copywriting

1. **Zero inglês na interface:** Toda palavra visível ao usuário deve estar em português natural.
2. **Verbo + Objeto em botões:** Use ações claras (ex.: *"Adicionar item"*, *"Comparar mercados"*, *"Confirmar preço"*).
3. **Preços sempre formatados no padrão brasileiro:** `R$ 12,90` (vírgula nos centavos, espaço após `R$`).
4. **Datas e atualizações relativas e curtas:** *"Atualizado há 35 min"*, *"Preço de 2 dias atrás"*.

### Tabela de Substituição Obrigatória

| ❌ Proibido (Inglês / Jargão) | ✅ Obrigatório na Interface |
| :--- | :--- |
| Checklist / Shopping list | **Lista de compras** / **Minha lista** |
| Dashboard / Home | **Início** / **Minhas listas** |
| Feed / Deals | **Ofertas** / **Preços baixos** |
| Ranking | **Mais baratos** / **Comparativo** |
| Checkout | **Fechar compra** |
| Status | **Situação** |
| Feedback | **Avisar erro** / **Enviar nota** |
| Login / Sign up | **Entrar** / **Criar conta** |
| Save / Delete | **Salvar** / **Remover** |
| Filter / Search | **Filtrar** / **Buscar** |
| Loading... | **Carregando...** / **Atualizando preços...** |
| Undo | **Desfazer** |

### Biblioteca de Microtextos Prontos

* **Resumo no topo da lista:** `"Total estimado: R$ 148,90"` | `"Economia de R$ 21,40 no mercado mais barato"`
* **Placeholder de busca:** `"Buscar arroz, café, sabão..."`
* **Lista vazia:** Título: `"Sua lista está vazia."` | Apoio: `"Adicione um item para ver onde sai mais barato."` | Botão: `"Adicionar primeiro item"`
* **Busca sem resultado:** Título: `"Nenhum item encontrado."` | Apoio: `"Tente buscar por outro nome ou adicione à lista mesmo assim."`
* **Preço desatualizado (> 48h):** `"Preço de 3 dias atrás. Confirme se ainda vale."`
* **Item marcado no carrinho:** Toast discreto: `"Item no carrinho."` (com ação `"Desfazer"`)
* **Preço confirmado/atualizado pelo usuário:** `"Preço atualizado. Obrigado por ajudar quem compra aqui."`
* **Erro genérico de conexão:** `"Não foi possível atualizar agora. Tente novamente em instantes."`

---

## 3. Identidade Visual e Tokens (Tailwind v4 / CSS Variables)

Copie este bloco diretamente em `src/app/globals.css`. **Não invente cores fora desta paleta.**

```css
@import "tailwindcss";

@theme inline {
  /* Cores da Marca — Mercado de Bairro */
  --color-primary: #C2412D;         /* Terracota — Ação principal, marca, item ativo */
  --color-primary-hover: #A63322;   /* Terracota escuro — Toque/Hover */
  --color-primary-soft: #F9EBE8;    /* Fundo suave para destaques ativos */

  --color-secondary: #2F5D50;       /* Verde Sálvia — Economia, menor preço, item concluído */
  --color-secondary-soft: #E8F0ED;  /* Fundo de selo "Menor preço" e ação de confirmar */

  --color-accent: #D97706;          /* Âmbar — Alerta de preço antigo/médio */
  --color-accent-soft: #FEF3C7;     /* Fundo suave de alerta */

  /* Neutros (Base quente e legível sob luz do dia) */
  --color-bg: #F8F6F2;              /* Fundo da aplicação (off-white quente) */
  --color-surface: #FFFFFF;         /* Cards, listas, modais, barra inferior */
  --color-surface-muted: #EFECE6;   /* Item riscado/marcado ou campo inativo */
  --color-border: #E5DFD6;          /* Linhas divisórias e bordas padrão */
  --color-border-strong: #CFC7BA;   /* Borda de input focado ou botão secundário */

  --color-text: #1F1D1B;            /* Texto principal e preços */
  --color-text-muted: #665F58;      /* Metadados, mercado, peso, tempo */
  --color-text-subtle: #8C847B;     /* Placeholder e itens riscados */

  /* Tipografia */
  --font-sans: var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif;

  /* Geometria — Arredondamento Leve (Obrigatório) */
  --radius-sm: 0.25rem;   /* 4px — Selos, etiquetas e caixa de seleção */
  --radius-md: 0.375rem;  /* 6px — Botões e campos de texto */
  --radius-lg: 0.5rem;    /* 8px — Cards de produto, item da lista e comparativos */
  --radius-xl: 0.75rem;   /* 12px — Gaveta inferior (bottom sheet) */

  /* Sombras discretas */
  --shadow-card: 0 1px 2px rgba(31, 29, 27, 0.05);
  --shadow-bar: 0 -2px 8px rgba(31, 29, 27, 0.06);
}

body {
  background-color: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
}

/* OBRIGATÓRIO em todo valor monetário para alinhamento vertical */
.preco {
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}
```

### Configuração de Fonte (`src/app/layout.tsx`)

```tsx
import { Plus_Jakarta_Sans } from "next/font/google";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});
```

---

## 4. Hierarquia Tipográfica (Mobile-First)

| Função | Tamanho / Peso | Classes Tailwind | Exemplo |
| :--- | :--- | :--- | :--- |
| **Título da Tela** | 20px / Bold | `text-xl font-bold tracking-tight` | Minha lista |
| **Total da Compra** | 24px / Bold (tabular) | `text-2xl font-bold preco` | R\$ 148,90 |
| **Título de Seção / Mercado** | 15px / SemiBold | `text-[15px] font-semibold` | Hortifrúti & Feira |
| **Nome do Produto** | 14px / Medium | `text-sm font-medium` | Azeite extravirgem 500ml |
| **Preço Unitário** | 15px / Bold (tabular) | `text-[15px] font-bold preco` | R\$ 34,90 |
| **Metadados / Atualização** | 12px / Regular | `text-xs text-text-muted` | Atualizado há 35 min |
| **Selo / Etiqueta** | 11px / SemiBold | `text-[11px] font-semibold uppercase tracking-wide` | Menor preço |

---

## 5. Diretrizes de Interface e Componentes

### Regras de Layout Mobile-First

* **Área de toque mínima:** `44px` (`min-h-11`) em todo item clicável, botão, filtro e ícone de ação.
* **Padding lateral padrão:** `16px` (`px-4`).
* **Espaçamento entre cards:** `8px` (`gap-2`).
* **Cantos:** Nunca usar `rounded-full` em botões ou cards (apenas em indicadores pontuais se estritamente necessário). Manter o perfil **geométrico com arredondamento leve** (`rounded-sm`, `rounded-md`, `rounded-lg`).

### Barra de Navegação Inferior Fixa (`h-16`)

Fundo `#FFFFFF`, borda superior `1px solid #E5DFD6`, sombra `--shadow-bar`. Máximo de 4 rotas:

1. **Listas** (Tela principal)
2. **Mercados** (Comparativo de preços por loja)
3. **Buscar** (Consulta rápida de produto na prateleira)
4. **Perfil** (Mercados favoritos e preferências)

### Card de Item da Lista

* **Estado Pendente:**
  * Fundo `#FFFFFF`, borda `1px solid #E5DFD6`, `rounded-lg`, `min-h-16`, `p-3`.
  * Esquerda: Caixa de seleção geométrica (`20px x 20px`, `rounded-[4px]`, borda `#CFC7BA`).
  * Centro: Nome do produto (`text-sm font-medium`), linha secundária com quantidade e mercado mais barato (`text-xs text-text-muted`).
  * Direita: Preço com classe `.preco font-bold` + selo verde sálvia (`bg-secondary-soft text-secondary`) com texto `"Menor preço"` quando aplicável.
* **Estado No Carrinho (Marcado):**
  * Fundo `#EFECE6`, borda transparente.
  * Caixa preenchida em Verde Sálvia (`#2F5D50`) com ícone de visto branco.
  * Nome do produto com `line-through text-text-subtle`.

### Botões

* **Primário:** `bg-primary hover:bg-primary-hover text-white h-11 px-4 rounded-md text-sm font-semibold`
* **Secundário:** `bg-surface border border-border-strong text-text h-11 px-4 rounded-md text-sm font-medium`
* **Ação Colaborativa (Confirmar Preço):** `bg-secondary-soft text-secondary h-9 px-3 rounded-md text-xs font-semibold`

---

## 6. Checklist de Qualidade para o Agente de Desenvolvimento

Antes de concluir qualquer tela ou componente, verifique:

* \[ \] Todos os textos, placeholders, rótulos e mensagens estão 100% em português?
* \[ \] As cores usadas correspondem exatamente aos tokens de `globals.css` (sem hexadecimais aleatórios)?
* \[ \] Todos os valores monetários usam a classe `.preco` (`tabular-nums`) e o formato `R$ 0,00`?
* \[ \] A geometria respeita o arredondamento leve (`4px`/`6px`/`8px`) sem botões totalmente redondos?
* \[ \] A altura mínima de toque é de pelo menos `44px` (`min-h-11`)?
* \[ \] Existe estado vazio, estado de carregamento e mensagem de erro clara para toda chamada ao Supabase?
* \[ \] A tela funciona perfeitamente em `360px` de largura sem rolagem horizontal?