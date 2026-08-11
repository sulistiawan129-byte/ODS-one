import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RevealObserver from "@/components/RevealObserver";
import SpotlightCards from "@/components/SpotlightCards";
import { getSettings } from "@/lib/settings";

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
