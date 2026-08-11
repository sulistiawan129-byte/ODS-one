import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RevealObserver from "@/components/RevealObserver";
import SpotlightCards from "@/components/SpotlightCards";

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});
const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://onedigitalsolution.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ONE DIGITAL SOLUTION — Undangan Digital, Sistem & Tugas Kuliah",
    template: "%s | ONE DIGITAL SOLUTION",
  },
  description:
    "Jasa pembuatan undangan digital pernikahan, khitan, dan ulang tahun, pembuatan sistem sederhana (kasir, inventaris, pendaftaran), serta bantuan tugas sekolah dan kuliah. Cepat, rapi, harga terjangkau.",
  keywords: [
    "jasa undangan digital",
    "buat undangan pernikahan online",
    "undangan digital khitan",
    "undangan digital ulang tahun",
    "jasa pembuatan sistem sederhana",
    "jasa sistem kasir toko",
    "jasa tugas kuliah",
    "jasa tugas sekolah",
    "one digital solution",
  ],
  authors: [{ name: "ONE DIGITAL SOLUTION" }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName: "ONE DIGITAL SOLUTION",
    title: "ONE DIGITAL SOLUTION — Undangan Digital, Sistem & Tugas Kuliah",
    description:
      "Jasa pembuatan undangan digital, sistem sederhana, dan bantuan tugas sekolah/kuliah. Cepat, rapi, harga terjangkau.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ONE DIGITAL SOLUTION",
    description:
      "Jasa pembuatan undangan digital, sistem sederhana, dan bantuan tugas sekolah/kuliah.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "ONE DIGITAL SOLUTION",
    url: siteUrl,
    description:
      "Jasa pembuatan undangan digital, sistem sederhana, dan bantuan tugas sekolah/kuliah.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Jakarta",
      addressCountry: "ID",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+62-812-3456-7890",
      contactType: "customer service",
      areaServed: "ID",
      availableLanguage: ["id"],
    },
  };

  return (
    <html lang="id" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="font-body antialiased" id="top">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Navbar />
        <main>{children}</main>
        <Footer />
        <RevealObserver />
        <SpotlightCards />
      </body>
    </html>
  );
}
