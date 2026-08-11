import type { Metadata } from "next";
import ContactForm from "./ContactForm";
import { getSettings, waLink } from "@/lib/settings";

// Selalu ambil data terbaru dari Supabase setiap halaman dibuka.
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Kontak",
  description:
    "Hubungi ONE DIGITAL SOLUTION melalui WhatsApp, email, atau form kontak untuk konsultasi jasa undangan digital, sistem sederhana, dan tugas sekolah/kuliah.",
  alternates: { canonical: "/kontak" },
};

export default async function KontakPage() {
  const settings = await getSettings();

  return (
    <div className="pt-[160px]">
      <section className="wrap pb-28">
        <div className="reveal mb-14 max-w-xl">
          <span className="mb-4 inline-block rounded-full border border-border-hi px-3.5 py-1.5 font-mono text-xs text-text-dim">
            KONTAK
          </span>
          <h1 className="font-display text-[clamp(28px,3.8vw,44px)] font-semibold leading-tight">
            Ada pertanyaan? Hubungi kami.
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1fr_1.2fr]">
          <div className="reveal space-y-5">
            <InfoCard label="WhatsApp" value={`+${settings.whatsapp}`} href={waLink(settings.whatsapp)} />
            <InfoCard label="Email" value={settings.email} href={`mailto:${settings.email}`} />
            <InfoCard label="Alamat" value={settings.address} />
            <div className="overflow-hidden rounded-[18px] border border-border">
              <iframe
                title={`Lokasi ${settings.site_name}`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`}
                width="100%"
                height="220"
                style={{ border: 0, filter: "grayscale(1) invert(0.9)" }}
                loading="lazy"
              />
            </div>
          </div>

          <div className="reveal">
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}

function InfoCard({ label, value, href }: { label: string; value: string; href?: string }) {
  const content = (
    <>
      <div className="mb-1 font-mono text-[11px] tracking-wider text-text-dimmer">{label.toUpperCase()}</div>
      <div className="font-medium">{value}</div>
    </>
  );
  const cls = "block rounded-[18px] border border-border bg-surface p-5 transition-colors hover:border-gold";
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {content}
    </a>
  ) : (
    <div className={cls}>{content}</div>
  );
}
