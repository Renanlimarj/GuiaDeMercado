export interface RadiusTokens {
  readonly sm: 4;
  readonly md: 6;
  readonly lg: 8;
  readonly xl: 12;
}

export interface TouchTargetTokens {
  readonly minTouchTargetPx: 44;
}

export interface BrandLayoutTokens extends TouchTargetTokens {
  readonly mobileMinViewportPx: 320;
  readonly mobileBaseRangePx: { readonly min: 360; readonly max: 430 };
  readonly horizontalPaddingPx: 16;
  readonly cardGapPx: 8;
  readonly radiiPx: Readonly<RadiusTokens>;
}

export const BRAND_LAYOUT: Readonly<BrandLayoutTokens> = Object.freeze({
  minTouchTargetPx: 44,
  mobileMinViewportPx: 320,
  mobileBaseRangePx: Object.freeze({ min: 360, max: 430 }),
  horizontalPaddingPx: 16,
  cardGapPx: 8,
  radiiPx: Object.freeze({
    sm: 4,
    md: 6,
    lg: 8,
    xl: 12,
  }),
});
