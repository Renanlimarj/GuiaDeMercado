import type { AboutUsSection } from "./types";

/**
 * Módulo editorial isolado da seção "Sobre nós" (#sobre-nos).
 * Para publicar a história completa de origem do projeto no futuro,
 * edite apenas `originStoryParagraphs` e defina `isOriginStoryPending: false`.
 */
export const ABOUT_US_CONTENT: Readonly<AboutUsSection> = Object.freeze({
  anchorId: "sobre-nos",
  title: "Sobre nós",
  missionLead:
    "O Guia de Supermercados nasceu com um propósito simples: ajudar famílias e pessoas no dia a dia a planejar suas compras com clareza, transparência e preços reais antes mesmo de sair de casa.",
  originStoryTitle: "Como surgiu o projeto",
  originStoryParagraphs: Object.freeze([
    "Acreditamos que comparar preços no mercado não deveria exigir planilhas complicadas nem depender de folhetos promocionais confusos. Queremos reunir informação prática, colaborativa e acessível para que cada pessoa saiba onde sua compra sai mais em conta.",
    "Em breve, compartilharemos aqui a história completa de como esta ideia começou, os desafios enfrentados e quem constrói o Guia de Supermercados todos os dias.",
  ]),
  isOriginStoryPending: true,
});
