import Link from "next/link";
import type { SiteSettings } from "@/lib/settings";
import { fallbackSettings } from "@/lib/settings";

export default function Footer({ settings = fallbackSettings }: { settings?: SiteSettings }) {
  return (
    <footer className="relative overflow-hidden border-t border-border pt-24 pb-8">
      <div
        aria-hidden
        className="select-none text-center font-display text-[clamp(90px,18vw,220px)] font-extrabold leading-[.8] tracking-tighter text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,.18)]"
      >
        ONE
      </div>

      <div className="wrap relative z-10 mt-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2 font-display text-[15px] font-bold">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo to-[#4f3fe0] text-sm font-bold text-white">
                1
              </span>
              ONE <span className="font-medium text-text-dim">DIGITAL SOLUTION</span>
            </Link>
            <p className="mt-3.5 max-w-xs text-sm text-text-dim">
              Jasa pembuatan undangan digital, sistem sederhana, dan bantuan tugas
              sekolah/kuliah — cepat, rapi, dan terjangkau.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-xs tracking-wider text-text-dimmer">LAYANAN</h4>
            <ul className="space-y-2.5 text-sm text-text-dim">
              <li><Link href="/layanan#undangan" className="hover:text-gold">Undangan Digital</Link></li>
              <li><Link href="/layanan#sistem" className="hover:text-gold">Sistem Sederhana</Link></li>
              <li><Link href="/layanan#tugas" className="hover:text-gold">Tugas Sekolah &amp; Kuliah</Link></li>
              <li><Link href="/produk" className="hover:text-gold">Daftar Harga</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs tracking-wider text-text-dimmer">HALAMAN</h4>
            <ul className="space-y-2.5 text-sm text-text-dim">
              <li><Link href="/galeri" className="hover:text-gold">Galeri</Link></li>
              <li><Link href="/pemesanan" className="hover:text-gold">Form Pemesanan</Link></li>
              <li><Link href="/kontak" className="hover:text-gold">Kontak</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs tracking-wider text-text-dimmer">KONTAK</h4>
            <ul className="space-y-2.5 text-sm text-text-dim">
              <li>{settings.email}</li>
              <li>+{settings.whatsapp}</li>
              <li>{settings.address}</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 text-[13px] text-text-dimmer">
          <span>© {new Date().getFullYear()} {settings.site_name}. Seluruh hak cipta dilindungi.</span>
          <a
            href="#top"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border-hi transition-transform hover:-translate-y-1 hover:border-gold"
            aria-label="Kembali ke atas"
          >
            ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
