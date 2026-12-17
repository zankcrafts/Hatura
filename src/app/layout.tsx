import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  Cormorant_Garamond,
  Playfair_Display,
} from "next/font/google";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.domain),
  title: {
    default: `${BRAND.name} — ${BRAND.shortTagline}`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.tagline,
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: BRAND.domain,
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.shortTagline}`,
    description:
      "Bikin Tamu Merasa Istimewa, Bahkan Sebelum Hari Bahagiamu Tiba. Santun Menyapa, Mewah Dipandang.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — ${BRAND.shortTagline}`,
    description: BRAND.tagline,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${cormorant.variable} ${playfair.variable}`}
    >
      <body className="font-sans min-h-screen selection:bg-emerald-800/15 selection:text-emerald-950">
        {children}
      </body>
    </html>
  );
}
