import { Playfair_Display } from "next/font/google";

// Font khusus untuk halaman undangan — di-scope lokal ke folder /u supaya
// tidak memengaruhi tampilan situs marketing utama (yang pakai Space Grotesk).
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

export default function InvitationLayout({ children }: { children: React.ReactNode }) {
  return <div className={playfair.variable}>{children}</div>;
}
