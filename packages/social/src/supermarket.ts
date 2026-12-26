export type MacroRegion = "Norte" | "Nordeste" | "Centro-Oeste" | "Sudeste" | "Sul";

const UF_TO_REGION: Readonly<Record<string, MacroRegion>> = {
  AC: "Norte",
  AP: "Norte",
  AM: "Norte",
  PA: "Norte",
  RO: "Norte",
  RR: "Norte",
  TO: "Norte",
  AL: "Nordeste",
  BA: "Nordeste",
  CE: "Nordeste",
  MA: "Nordeste",
  PB: "Nordeste",
  PE: "Nordeste",
  PI: "Nordeste",
  RN: "Nordeste",
  SE: "Nordeste",
  DF: "Centro-Oeste",
  GO: "Centro-Oeste",
  MT: "Centro-Oeste",
  MS: "Centro-Oeste",
  ES: "Sudeste",
  MG: "Sudeste",
  RJ: "Sudeste",
  SP: "Sudeste",
  PR: "Sul",
  RS: "Sul",
  SC: "Sul",
};

export function deriveMacroRegionFromUf(uf: string): MacroRegion | null {
  return UF_TO_REGION[uf.trim().toUpperCase()] ?? null;
}

export interface GeoCoords {
  readonly latitude: number;
  readonly longitude: number;
  readonly accuracyMeters?: number;
}

export interface SupermarketGeoCandidate {
  readonly id: string;
  readonly name: string;
  readonly latitude: number | null;
  readonly longitude: number | null;
}

export interface RankedSupermarket extends SupermarketGeoCandidate {
  readonly distanceMeters: number;
}

export function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function rankNearbySupermarkets(
  userCoords: GeoCoords,
  stores: readonly SupermarketGeoCandidate[],
): { readonly nearby: readonly RankedSupermarket[]; readonly likelyHereId: string | null } {
  const nearby = stores
    .filter(
      (s): s is SupermarketGeoCandidate & { latitude: number; longitude: number } =>
        typeof s.latitude === "number" && typeof s.longitude === "number",
    )
    .map((s) => ({
      ...s,
      distanceMeters: haversineMeters(
        userCoords.latitude,
        userCoords.longitude,
        s.latitude,
        s.longitude,
      ),
    }))
    .filter((s) => s.distanceMeters <= 2000)
    .sort((a, b) => a.distanceMeters - b.distanceMeters);

  const accuracyOk = userCoords.accuracyMeters === undefined || userCoords.accuracyMeters <= 300;
  const within150 = nearby.filter((s) => s.distanceMeters <= 150);
  const likelyHereId = accuracyOk && within150.length === 1 ? (within150[0]?.id ?? null) : null;

  return { nearby, likelyHereId };
}
