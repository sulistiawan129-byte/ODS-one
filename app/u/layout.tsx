import { Playfair_Display, Cormorant_Garamond, Parisienne, Cinzel, Jost } from "next/font/google";

// Font khusus untuk halaman undangan — di-scope lokal ke folder /u supaya
// tidak memengaruhi tampilan situs marketing utama (yang pakai Space Grotesk).
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
});
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif-alt",
});
const parisienne = Parisienne({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-script",
});
const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-label",
});
const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans-inv",
});

export default function InvitationLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${playfair.variable} ${cormorant.variable} ${parisienne.variable} ${cinzel.variable} ${jost.variable}`}>
      {children}
    </div>
  );
}
