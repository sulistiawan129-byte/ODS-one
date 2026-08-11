import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RevealObserver from "@/components/RevealObserver";
import SpotlightCards from "@/components/SpotlightCards";
import { getSettings } from "@/lib/settings";

// Selalu ambil data settings terbaru (nama situs, WA, email, alamat) dari
// Supabase setiap halaman dibuka — supaya perubahan di Admin Dashboard
// langsung tampil di Navbar & Footer tanpa perlu deploy ulang.
export const revalidate = 0;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer settings={settings} />
      <RevealObserver />
      <SpotlightCards />
    </>
  );
}
