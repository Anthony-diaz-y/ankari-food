import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { HideOnAdmin } from "@/components/hide-on-admin";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/lib/site";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  axes: ["SOFT", "WONK"],
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "Ankari Food | Cocina y repostería artesanal",
    template: "%s | Ankari Food",
  },
  description: site.description,
  keywords: [
    "repostería artesanal",
    "comidas por encargo",
    "postres",
    "arreglos",
    "mesas dulces",
    "Lima",
    "Perú",
  ],
  openGraph: {
    title: "Ankari Food | Cocina y repostería artesanal",
    description: site.description,
    locale: "es_PE",
    siteName: site.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ankari Food | Cocina y repostería artesanal",
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#f6f0e3",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      className={`${fraunces.variable} ${instrument.variable}`}
      lang="es"
      data-scroll-behavior="smooth"
    >
      <body className="flex min-h-dvh flex-col">
        <noscript>
          <style>{`.reveal{opacity:1 !important;transform:none !important;filter:none !important;}`}</style>
        </noscript>
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        <HideOnAdmin>
          <SiteHeader />
        </HideOnAdmin>
        <main className="flex-1" id="contenido">
          {children}
        </main>
        <HideOnAdmin>
          <SiteFooter />
        </HideOnAdmin>
      </body>
    </html>
  );
}
