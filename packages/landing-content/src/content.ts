import { ABOUT_US_CONTENT } from "./about-us";
import type { LandingPageContent } from "./types";

export const LANDING_CONTENT: Readonly<LandingPageContent> = Object.freeze({
  brandName: "Guia de Supermercados",
  tagline: "Sua lista de compras com o preço real antes de sair de casa.",
  navigation: Object.freeze([
    { label: "Como funciona", href: "#como-funciona" as const },
    { label: "Telas do aplicativo", href: "#telas-do-aplicativo" as const },
    { label: "Sobre nós", href: "#sobre-nos" as const },
  ]),
  hero: Object.freeze({
    badge: "Mercado de Bairro • Preços reais da comunidade",
    title: "Sua lista de compras com o preço real antes de sair de casa.",
    subtitle:
      "Organize sua lista por categorias, confira os valores praticados nos supermercados próximos, leia seus cupons fiscais e acompanhe sua inflação pessoal em um só lugar.",
    imageSrc: "/images/landing/hero-lista-compras.svg",
    imageAlt:
      "Tela inicial da lista de compras do Guia de Supermercados mostrando categorias, economia estimada e preços em reais.",
    imageWidth: 390,
    imageHeight: 520,
    imageCaption:
      "Lista de compras organizada com total estimado em reais e destaque para o mercado mais econômico.",
  }),
  howItWorks: Object.freeze({
    anchorId: "como-funciona",
    title: "Para que serve o Guia de Supermercados",
    subtitle:
      "Tudo pensado para resolver suas compras com uma mão só, sem poluição visual e com preços reais.",
    items: Object.freeze([
      {
        id: "lista-categorias",
        iconName: "lista" as const,
        title: "Lista de compras por categorias",
        description:
          "Monte sua lista separada por corredores, receba sugestões dos últimos itens comprados e marque cada produto com um toque.",
      },
      {
        id: "precos-reais",
        iconName: "preco" as const,
        title: "Preços reais nos mercados próximos",
        description:
          "Veja quanto cada item custa nos supermercados da sua região e descubra a economia estimada antes de sair de casa.",
      },
      {
        id: "leitura-cupom",
        iconName: "cupom" as const,
        title: "Leitura de código de barras e cupom fiscal",
        description:
          "Escaneie produtos com a câmera ou leia o código QR e a foto do cupom fiscal após a compra para registrar preços sem esforço.",
      },
      {
        id: "inflacao-pessoal",
        iconName: "inflacao" as const,
        title: "Inflação pessoal e geral (método do IBGE)",
        description:
          "Acompanhe a variação real dos preços que você paga ao longo dos meses e compare com a inflação geral por cidade, região ou mercado.",
      },
      {
        id: "avaliacao-mercados",
        iconName: "estrela" as const,
        title: "Avaliação simples de 1 a 5 estrelas",
        description:
          "Avalie a experiência nos supermercados que você visitou com notas de 1 a 5 estrelas, de forma objetiva e confiável.",
      },
    ]),
  }),
  showcase: Object.freeze({
    anchorId: "telas-do-aplicativo",
    title: "Conheça o aplicativo por dentro",
    subtitle:
      "Veja como cada tela foi desenhada para leitura rápida sob luz do dia, com preços alinhados e toques confortáveis.",
    screens: Object.freeze([
      {
        id: "lista-compras",
        title: "Lista de compras por categorias",
        description:
          "Itens agrupados por seção do mercado, com o último preço registrado no local e total estimado atualizado na hora.",
        imageSrc: "/images/landing/tela-lista-categorias.svg",
        imageAlt:
          "Tela da lista de compras separada por categorias como Hortifrúti e Mercearia, com preços unitários e economia de R$ 21,40.",
        width: 360,
        height: 480,
        caption: "Lista de compras por categorias com total estimado de R$ 148,90.",
        illustrativePrices: Object.freeze(["R$ 148,90", "R$ 21,40", "R$ 34,90", "R$ 8,50"]),
      },
      {
        id: "leitura-cupom",
        title: "Código de barras e cupom fiscal",
        description:
          "Use a câmera para identificar o produto pelo código de barras ou importe os itens direto pelo código QR do cupom fiscal.",
        imageSrc: "/images/landing/tela-leitura-cupom.svg",
        imageAlt:
          "Tela de leitura de código QR do cupom fiscal exibindo itens reconhecidos e preços confirmados em reais.",
        width: 360,
        height: 480,
        caption: "Leitura rápida de cupom fiscal com registro automático de preços.",
        illustrativePrices: Object.freeze(["R$ 24,90", "R$ 6,49", "R$ 11,80"]),
      },
      {
        id: "inflacao-pessoal",
        title: "Inflação pessoal e histórico",
        description:
          "Compare a variação ponderada das suas compras pelo método do IBGE com a média da sua cidade e acompanhe o histórico por produto.",
        imageSrc: "/images/landing/tela-inflacao-pessoal.svg",
        imageAlt:
          "Tela do painel de inflação pessoal comparando sua variação mensal com a inflação geral da cidade e histórico de preços.",
        width: 360,
        height: 480,
        caption: "Histórico de preços e acompanhamento de inflação pessoal e geral.",
        illustrativePrices: Object.freeze(["R$ 27,90", "R$ 31,50"]),
      },
      {
        id: "avaliacao-mercados",
        title: "Supermercados próximos e notas",
        description:
          "Encontre os mercados próximos ao iniciar sua compra, compare o custo total da lista e confira a nota média de 1 a 5 estrelas.",
        imageSrc: "/images/landing/tela-avaliacao-mercados.svg",
        imageAlt:
          "Tela de supermercados próximos mostrando distância, nota em estrelas de 1 a 5 e valor estimado da cesta.",
        width: 360,
        height: 480,
        caption: "Comparativo de supermercados próximos com avaliação de 1 a 5 estrelas.",
        illustrativePrices: Object.freeze(["R$ 142,30", "R$ 156,80"]),
      },
    ]),
  }),
  aboutUs: ABOUT_US_CONTENT,
  finalCallout: Object.freeze({
    title: "Pronto para economizar na próxima ida ao mercado?",
    description:
      "Crie sua conta gratuita com o Google em segundos ou explore primeiro o catálogo de produtos e a inflação geral em modo leitura.",
  }),
  footer: Object.freeze({
    summary:
      "Guia de Supermercados — Lista de compras colaborativa, preços reais de mercado e acompanhamento transparente de inflação.",
    navigationTitle: "Navegação",
    publicLinksTitle: "Acesso aberto",
    publicLinks: Object.freeze([
      { label: "Explorar produtos", href: "/produtos" },
      { label: "Ver inflação geral", href: "/inflacao" },
      { label: "Sobre nós", href: "/sobre" },
    ]),
    copyright: "© 2026 Guia de Supermercados. Todos os direitos reservados.",
  }),
});
