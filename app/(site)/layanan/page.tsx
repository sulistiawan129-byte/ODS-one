import type { Metadata } from "next";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { fallbackServices, faqs, type ServiceItem } from "@/lib/servicesData";

// Selalu ambil data terbaru dari Supabase setiap halaman dibuka.
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Layanan",
  description:
    "Layanan lengkap ONE DIGITAL SOLUTION: pembuatan undangan digital, sistem sederhana, dan bantuan tugas sekolah/kuliah. Proses jelas dan transparan dari awal hingga selesai.",
  alternates: { canonical: "/layanan" },
};

async function getServices(): Promise<ServiceItem[]> {
  if (!supabase) return fallbackServices;
  try {
    const { data, error } = await supabase
      .from("services")
      .select("id, tag, title, description, features, testimonial_quote, testimonial_author")
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return fallbackServices;
    return data as ServiceItem[];
  } catch {
    return fallbackServices;
  }
}

export default async function LayananPage() {
  const services = await getServices();

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="pt-[160px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <section className="wrap pb-20">
        <div className="reveal max-w-xl">
          <span className="mb-4 inline-block rounded-full border border-border-hi px-3.5 py-1.5 font-mono text-xs text-text-dim">
            LAYANAN KAMI
          </span>
          <h1 className="font-display text-[clamp(30px,4vw,48px)] font-semibold leading-tight">
            Tiga layanan inti, dikerjakan tim yang sama.
          </h1>
        </div>
      </section>

      {services.map((s, i) => (
        <section key={s.id} id={s.id} className="wrap scroll-mt-32 pb-24">
          <div className="reveal grid grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
            <div className={i % 2 === 1 ? "md:order-2" : ""}>
              <span className="mb-4 inline-block rounded-md bg-gold/10 px-2.5 py-1 font-mono text-[11px] text-gold">
                {s.tag}
              </span>
              <h2 className="mb-4 font-display text-2xl font-semibold sm:text-3xl">{s.title}</h2>
              <p className="mb-6 text-text-dim">{s.description}</p>
              <ul className="space-y-3 text-[15px] text-text-dim">
                {s.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gold" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className={i % 2 === 1 ? "md:order-1" : ""}>
              <div className="rounded-[20px] border border-border bg-surface p-8">
                <p className="mb-4 font-display text-lg font-medium">&quot;{s.testimonial_quote}&quot;</p>
                <p className="text-[13.5px] text-text-dimmer">{s.testimonial_author}</p>
              </div>
            </div>
          </div>
        </section>
      ))}

      <section className="wrap pb-28">
        <h2 className="reveal mb-10 font-display text-2xl font-semibold">Pertanyaan Umum</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {faqs.map((f) => (
            <div key={f.q} className="reveal rounded-2xl border border-border bg-surface p-6">
              <h3 className="mb-2 font-semibold">{f.q}</h3>
              <p className="text-[14.5px] text-text-dim">{f.a}</p>
            </div>
          ))}
        </div>
        <div className="reveal mt-12 text-center">
          <Link
            href="/pemesanan"
            className="inline-block rounded-full bg-gradient-to-br from-indigo to-[#5c4de0] px-7 py-3.5 text-[14.5px] font-semibold text-white transition-transform hover:-translate-y-0.5"
          >
            Konsultasi Kebutuhan Anda
          </Link>
        </div>
      </section>
    </div>
  );
}
