import Link from "next/link";
import type { Metadata } from "next";
import RotatingWord from "@/components/RotatingWord";
import Counter from "@/components/Counter";

export const metadata: Metadata = {
  title: "Beranda",
  description:
    "ONE DIGITAL SOLUTION menyediakan jasa pembuatan undangan digital, sistem sederhana, dan bantuan tugas sekolah/kuliah dengan proses cepat dan hasil rapi.",
  alternates: { canonical: "/" },
};

const services = [
  {
    tag: "01 · UNDANGAN",
    title: "Undangan Digital",
    desc: "Pernikahan, khitan, ulang tahun, dan acara lainnya — desain elegan, siap dibagikan lewat WhatsApp.",
    href: "/layanan#undangan",
  },
  {
    tag: "02 · SISTEM",
    title: "Sistem Sederhana",
    desc: "Kasir, inventaris, hingga pendaftaran online — sistem ringan yang cocok untuk usaha kecil.",
    href: "/layanan#sistem",
  },
  {
    tag: "03 · AKADEMIK",
    title: "Tugas Sekolah & Kuliah",
    desc: "Makalah, laporan, slide presentasi, hingga pendampingan tugas akhir — rapi dan tepat waktu.",
    href: "/layanan#tugas",
  },
];

export default function HomePage() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden pb-24 pt-[200px]">
        <div className="grid-bg" />
        <div
          className="glow-spot animate-floaty"
          style={{ top: "-120px", left: "50%", transform: "translateX(-50%)" }}
        />
        <div className="glow-spot gold" style={{ top: "60px", left: "70%" }} />

        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <span className="mb-7 inline-flex items-center gap-2 rounded-full border border-border-hi bg-white/[.02] px-4 py-1.5 font-mono text-xs tracking-wider text-text-dim">
            <span className="h-1.5 w-1.5 animate-pulse2 rounded-full bg-emerald-400 shadow-[0_0_0_3px_rgba(52,211,153,.18)]" />
            SATU MITRA · TIGA LAYANAN DIGITAL
          </span>
          <h1 className="mb-6 font-display text-[clamp(34px,6.4vw,66px)] font-bold leading-[1.05]">
            Solusi digital untuk <RotatingWord words={["Pernikahan", "Usaha Anda", "Tugas Kuliah", "Acara Anda"]} />
          </h1>
          <p className="mx-auto mb-10 max-w-lg text-lg text-text-dim">
            ONE DIGITAL SOLUTION membantu Anda membuat undangan digital, sistem
            sederhana, dan tugas sekolah/kuliah — cepat, rapi, dan harga bersahabat.
          </p>
          <div className="mb-16 flex flex-wrap justify-center gap-3.5">
            <Link
              href="/pemesanan"
              className="rounded-full bg-gradient-to-br from-indigo to-[#5c4de0] px-6 py-3.5 text-[14.5px] font-semibold text-white transition-transform hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_rgba(124,107,255,.65)]"
            >
              Pesan Sekarang
            </Link>
            <Link
              href="/produk"
              className="rounded-full border border-border-hi px-6 py-3.5 text-[14.5px] font-semibold transition-colors hover:border-gold hover:text-gold"
            >
              Lihat Daftar Harga
            </Link>
          </div>
        </div>

        {/* console visual */}
        <div className="reveal relative z-10 mx-auto max-w-4xl px-6">
          <div className="rounded-[20px] border border-border bg-gradient-to-b from-surface to-bg-soft p-1.5 shadow-[0_40px_80px_-30px_rgba(0,0,0,.7)]">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-border-hi" />
              <span className="h-2.5 w-2.5 rounded-full bg-border-hi" />
              <span className="h-2.5 w-2.5 rounded-full bg-border-hi" />
              <span className="ml-2 font-mono text-[11.5px] text-text-dimmer">one-control.system</span>
            </div>
            <div className="grid grid-cols-3 gap-3.5 p-6 sm:grid-cols-3">
              {[
                { label: "Undangan", tag: "AKTIF" },
                { label: "Sistem", tag: "SYNCED" },
                { label: "Tugas", tag: "LIVE" },
              ].map((n) => (
                <div
                  key={n.label}
                  className="rounded-2xl border border-border bg-surface-hi p-4 text-left transition-transform hover:-translate-y-1.5 hover:border-indigo"
                >
                  <div className="mb-3 h-6 w-6 rounded bg-gold/20" />
                  <div className="mb-1 text-[12.5px] font-semibold">{n.label}</div>
                  <div className="font-mono text-[10.5px] text-text-dimmer">{n.tag}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <div className="wrap pt-4">
        <div className="reveal grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
          {[
            { target: 120, suffix: "+", label: "Proyek diselesaikan" },
            { target: 65, suffix: "+", label: "Klien aktif" },
            { target: 98, suffix: "%", label: "Tepat waktu" },
            { target: 6, suffix: "+", label: "Tahun pengalaman" },
          ].map((s) => (
            <div key={s.label} className="bg-bg p-9 text-center">
              <Counter target={s.target} suffix={s.suffix} />
              <div className="mt-1 text-[13px] text-text-dimmer">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* SERVICES */}
      <section className="section-pad py-28">
        <div className="wrap">
          <div className="reveal mb-14 max-w-xl">
            <span className="mb-4 inline-block rounded-full border border-border-hi px-3.5 py-1.5 font-mono text-xs text-text-dim">
              LAYANAN KAMI
            </span>
            <h2 className="font-display text-[clamp(26px,3.4vw,40px)] font-semibold leading-tight">
              Tiga layanan, satu standar kualitas.
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {services.map((s) => (
              <Link
                href={s.href}
                key={s.title}
                className="spotlight-card reveal rounded-[18px] border border-border bg-surface p-7 transition-colors hover:border-border-hi"
              >
                <span className="mb-5 inline-block rounded-md bg-gold/10 px-2.5 py-1 font-mono text-[11px] text-gold">
                  {s.tag}
                </span>
                <h3 className="mb-2.5 font-display text-lg font-semibold">{s.title}</h3>
                <p className="text-[14.5px] text-text-dim">{s.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-28">
        <div className="wrap">
          <div className="reveal relative overflow-hidden rounded-[28px] border border-border-hi bg-gradient-to-br from-[#1a1730] to-[#0e0d18] p-12 text-center sm:p-16">
            <div className="glow-spot" style={{ top: "-200px", left: "50%" }} />
            <h2 className="relative z-10 mb-4 font-display text-[clamp(26px,3.6vw,40px)] font-semibold">
              Siap mulai proyek Anda?
            </h2>
            <p className="relative z-10 mx-auto mb-8 max-w-md text-text-dim">
              Isi form pemesanan, tim kami akan menghubungi Anda dalam 1x24 jam
              dengan penawaran dan estimasi waktu pengerjaan.
            </p>
            <Link
              href="/pemesanan"
              className="relative z-10 inline-block rounded-full bg-gradient-to-br from-indigo to-[#5c4de0] px-7 py-3.5 text-[14.5px] font-semibold text-white transition-transform hover:-translate-y-0.5"
            >
              Buat Pesanan Sekarang
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
