import {
  findForbiddenUiTerms,
  type CopyValidationResult,
  type CopyViolation,
} from "@guiadesupermercados/design-tokens";
import type { LandingPageContent } from "./types";

const BRL_PRICE_PATTERN = /^R\$ \d{1,3}(\.\d{3})*,\d{2}$/;

function checkCopyField(field: string, value: string, violations: CopyViolation[]): void {
  const terms = findForbiddenUiTerms(value);
  for (const term of terms) {
    violations.push({
      field,
      term,
      reason: `Termo proibido encontrado em "${field}": "${term}".`,
    });
  }
}

/**
 * Validates all structural, brand, image, currency, and pt-BR copy invariants of LANDING_CONTENT.
 */
export function validateLandingContent(content: LandingPageContent): CopyValidationResult {
  const violations: CopyViolation[] = [];

  if (content.brandName !== "Guia de Supermercados") {
    violations.push({
      field: "brandName",
      term: content.brandName,
      reason: 'A marca oficial deve ser exatamente "Guia de Supermercados".',
    });
  }

  if (content.showcase.screens.length < 4) {
    violations.push({
      field: "showcase.screens",
      term: String(content.showcase.screens.length),
      reason: "A vitrine do sistema deve conter pelo menos 4 telas ilustrativas.",
    });
  }

  const textEntries: Array<[string, string]> = [
    ["brandName", content.brandName],
    ["tagline", content.tagline],
    ["hero.badge", content.hero.badge],
    ["hero.title", content.hero.title],
    ["hero.subtitle", content.hero.subtitle],
    ["hero.imageAlt", content.hero.imageAlt],
    ["hero.imageCaption", content.hero.imageCaption],
    ["howItWorks.title", content.howItWorks.title],
    ["howItWorks.subtitle", content.howItWorks.subtitle],
    ["showcase.title", content.showcase.title],
    ["showcase.subtitle", content.showcase.subtitle],
    ["aboutUs.title", content.aboutUs.title],
    ["aboutUs.missionLead", content.aboutUs.missionLead],
    ["aboutUs.originStoryTitle", content.aboutUs.originStoryTitle],
    ["finalCallout.title", content.finalCallout.title],
    ["finalCallout.description", content.finalCallout.description],
    ["footer.summary", content.footer.summary],
    ["footer.navigationTitle", content.footer.navigationTitle],
    ["footer.publicLinksTitle", content.footer.publicLinksTitle],
    ["footer.copyright", content.footer.copyright],
  ];

  for (const item of content.navigation) {
    textEntries.push(["navigation.label", item.label]);
  }
  for (const item of content.howItWorks.items) {
    textEntries.push([`howItWorks.${item.id}.title`, item.title]);
    textEntries.push([`howItWorks.${item.id}.description`, item.description]);
  }
  for (const [idx, paragraph] of content.aboutUs.originStoryParagraphs.entries()) {
    textEntries.push([`aboutUs.originStoryParagraphs[${idx}]`, paragraph]);
  }
  for (const link of content.footer.publicLinks) {
    textEntries.push(["footer.publicLinks.label", link.label]);
  }

  for (const screen of content.showcase.screens) {
    textEntries.push([`showcase.${screen.id}.title`, screen.title]);
    textEntries.push([`showcase.${screen.id}.description`, screen.description]);
    textEntries.push([`showcase.${screen.id}.imageAlt`, screen.imageAlt]);
    textEntries.push([`showcase.${screen.id}.caption`, screen.caption]);

    if (screen.imageAlt.trim().length < 15) {
      violations.push({
        field: `showcase.${screen.id}.imageAlt`,
        term: screen.imageAlt,
        reason: "Texto alternativo da imagem deve ter pelo menos 15 caracteres.",
      });
    }

    if (screen.width <= 0 || screen.height <= 0) {
      violations.push({
        field: `showcase.${screen.id}.dimensions`,
        term: `${screen.width}x${screen.height}`,
        reason: "Dimensões intrínsecas da imagem devem ser positivas.",
      });
    }

    for (const price of screen.illustrativePrices ?? []) {
      if (!BRL_PRICE_PATTERN.test(price)) {
        violations.push({
          field: `showcase.${screen.id}.illustrativePrices`,
          term: price,
          reason: `Preço ilustrativo fora do padrão "R$ 0,00": ${price}`,
        });
      }
    }
  }

  for (const [field, value] of textEntries) {
    checkCopyField(field, value, violations);
  }

  if (violations.length > 0) {
    return { valid: false, violations };
  }

  return { valid: true };
}
