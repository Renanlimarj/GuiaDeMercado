export interface BasketRelative {
  readonly weight: number;
  readonly relative: number;
}

export function computeModifiedLaspeyresIndex(basket: readonly BasketRelative[]): {
  readonly indexMultiplier: number;
  readonly monthlyRatePercent: number;
} {
  const totalWeight = basket.reduce((acc, item) => acc + item.weight, 0);
  if (totalWeight <= 0) {
    return { indexMultiplier: 1, monthlyRatePercent: 0 };
  }

  const indexMultiplier = basket.reduce(
    (acc, item) => acc + (item.weight / totalWeight) * item.relative,
    0,
  );
  const monthlyRatePercent = (indexMultiplier - 1) * 100;

  return { indexMultiplier, monthlyRatePercent };
}

export function chainMonthlyRates(monthlyRatesPercent: readonly number[]): number {
  const chained = monthlyRatesPercent.reduce((acc, rate) => acc * (1 + rate / 100), 1);
  return (chained - 1) * 100;
}

export function evaluateSampleSufficiency(
  productCount: number,
  contributorCount: number,
): { readonly sufficient: boolean; readonly warning: "Amostra reduzida" | null } {
  if (productCount < 5 || contributorCount < 3) {
    return { sufficient: false, warning: "Amostra reduzida" };
  }
  return { sufficient: true, warning: null };
}
