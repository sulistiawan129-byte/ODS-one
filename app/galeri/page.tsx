import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Galeri",
  description:
    "Contoh hasil karya ONE DIGITAL SOLUTION: undangan digital, sistem sederhana, dan tugas sekolah/kuliah yang telah kami kerjakan.",
  alternates: { canonical: "/galeri" },
};

const gallery = [
  { cat: "Undangan", title: "Undangan Pernikahan — Tema Minimalis", gradient: "from-indigo/30 to-transparent" },
  { cat: "Undangan", title: "Undangan Khitan — Tema Ceria", gradient: "from-gold/30 to-transparent" },
  { cat: "Undangan", title: "Undangan Ulang Tahun Anak", gradient: "from-emerald-400/20 to-transparent" },
  { cat: "Undangan", title: "Undangan Wisuda", gradient: "from-indigo/30 to-transparent" },
  { cat: "Sistem", title: "Dashboard Kasir Toko", gradient: "from-gold/30 to-transparent" },
  { cat: "Sistem", title: "Sistem Inventaris Gudang", gradient: "from-indigo/30 to-transparent" },
  { cat: "Sistem", title: "Formulir Pendaftaran Online", gradient: "from-emerald-400/20 to-transparent" },
  { cat: "Tugas", title: "Slide Presentasi Tugas Kuliah", gradient: "from-gold/30 to-transparent" },
  { cat: "Tugas", title: "Laporan Praktikum", gradient: "from-indigo/30 to-transparent" },
];

export default function GaleriPage() {
  return (
    <div className="pt-[160px]">
      <section className="wrap pb-16">
        <div className="reveal max-w-xl">
          <span className="mb-4 inline-block rounded-full border border-border-hi px-3.5 py-1.5 font-mono text-xs text-text-dim">
            GALERI
          </span>
          <h1 className="font-display text-[clamp(30px,4vw,48px)] font-semibold leading-tight">
            Sebagian hasil kerja kami.
          </h1>
          <p className="mt-4 text-text-dim">
            Placeholder galeri di bawah ini siap diganti dengan foto atau
            tangkapan layar hasil karya asli setelah proyek Anda selesai.
          </p>
        </div>
      </section>

      <section className="wrap pb-28">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((g) => (
            <div
              key={g.title}
              className="reveal group overflow-hidden rounded-[18px] border border-border bg-surface"
            >
              <div
                className={`flex h-52 items-center justify-center bg-gradient-to-br ${g.gradient} bg-surface-hi transition-transform duration-500 group-hover:scale-105`}
              >
                <span className="font-mono text-xs tracking-widest text-text-dimmer">
                  PRATINJAU
                </span>
              </div>
              <div className="p-5">
                <span className="mb-2 inline-block rounded-md bg-white/5 px-2.5 py-1 font-mono text-[10.5px] text-text-dim">
                  {g.cat.toUpperCase()}
                </span>
                <h3 className="font-medium">{g.title}</h3>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
