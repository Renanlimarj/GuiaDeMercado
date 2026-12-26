import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Guia de Supermercados — Sua lista de compras com o preço real",
  description:
    "Monte sua lista de compras por categorias, compare preços reais nos supermercados próximos, leia cupons fiscais e acompanhe sua inflação pessoal.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F8F6F2",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={plusJakarta.variable}>
      <body className="min-h-dvh bg-bg text-text antialiased selection:bg-primary-soft selection:text-primary">
        {children}
      </body>
    </html>
  );
}
