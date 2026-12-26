import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@guiadesupermercados/design-tokens",
    "@guiadesupermercados/landing-content",
    "@guiadesupermercados/catalog",
    "@guiadesupermercados/social",
    "@guiadesupermercados/shopping-list",
    "@guiadesupermercados/ratings",
    "@guiadesupermercados/points",
    "@guiadesupermercados/inflation-engine",
    "@guiadesupermercados/receipt-parser",
    "@guiadesupermercados/partner-api",
  ],
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
