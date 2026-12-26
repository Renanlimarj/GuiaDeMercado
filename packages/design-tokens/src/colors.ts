export interface BrandColorTokens {
  readonly themeMode: "light";
  readonly primary: "#C2412D";
  readonly primaryHover: "#A63322";
  readonly primarySoft: "#F9EBE8";
  readonly secondary: "#2F5D50";
  readonly secondarySoft: "#E8F0ED";
  readonly accent: "#D97706";
  readonly accentSoft: "#FEF3C7";
  readonly bg: "#F8F6F2";
  readonly surface: "#FFFFFF";
  readonly surfaceMuted: "#EFECE6";
  readonly border: "#E5DFD6";
  readonly borderStrong: "#CFC7BA";
  readonly text: "#1F1D1B";
  readonly textMuted: "#665F58";
  readonly textSubtle: "#8C847B";
}

/**
 * Light-Mode-Only color palette matching docs/design-system.md ("Mercado de Bairro").
 */
export const BRAND_COLORS: Readonly<BrandColorTokens> = Object.freeze({
  themeMode: "light",
  primary: "#C2412D",
  primaryHover: "#A63322",
  primarySoft: "#F9EBE8",
  secondary: "#2F5D50",
  secondarySoft: "#E8F0ED",
  accent: "#D97706",
  accentSoft: "#FEF3C7",
  bg: "#F8F6F2",
  surface: "#FFFFFF",
  surfaceMuted: "#EFECE6",
  border: "#E5DFD6",
  borderStrong: "#CFC7BA",
  text: "#1F1D1B",
  textMuted: "#665F58",
  textSubtle: "#8C847B",
});
