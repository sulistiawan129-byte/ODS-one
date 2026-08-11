import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Layanan",
  description:
    "Layanan lengkap ONE DIGITAL SOLUTION: pembuatan undangan digital, sistem sederhana, dan bantuan tugas sekolah/kuliah. Proses jelas dan transparan dari awal hingga selesai.",
  alternates: { canonical: "/layanan" },
};

const faqs = [
  {
    q: "Berapa lama proses pengerjaan undangan digital?",
    a: "Rata-rata 1-3 hari kerja setelah data dan tema disepakati, tergantung antrian dan kompleksitas desain.",
  },
  {
    q: "Apakah sistem yang dibuat bisa disesuaikan dengan kebutuhan usaha saya?",
    a: "Bisa. Kami akan diskusi dulu untuk memahami alur kerja bisnis Anda sebelum membangun sistemnya.",
  },
  {
    q: "Apakah tugas yang dikerjakan dijamin orisinal?",
    a: "Ya, setiap tugas disusun sesuai instruksi dan kebutuhan Anda, bukan hasil salin-tempel dari sumber lain.",
  },
  {
    q: "Bagaimana cara pembayarannya?",
    a: "Pembayaran dapat dilakukan setelah detail pesanan disepakati melalui WhatsApp, dengan sistem DP untuk proyek besar.",
  },
];

export default function LayananPage() {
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

      {/* UNDANGAN */}
      <section id="undangan" className="wrap scroll-mt-32 pb-24">
        <div className="reveal grid grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
          <div>
            <span className="mb-4 inline-block rounded-md bg-gold/10 px-2.5 py-1 font-mono text-[11px] text-gold">
              01 · UNDANGAN DIGITAL
            </span>
            <h2 className="mb-4 font-display text-2xl font-semibold sm:text-3xl">
              Pernikahan, khitan, ulang tahun, dan acara lainnya.
            </h2>
            <p className="mb-6 text-text-dim">
              Undangan digital yang bisa dibagikan lewat WhatsApp atau media sosial,
              lengkap dengan RSVP, galeri foto, hitung mundur, dan peta lokasi acara.
            </p>
            <ul className="space-y-3 text-[15px] text-text-dim">
              {[
                "Desain tema dapat disesuaikan dengan konsep acara",
                "Fitur RSVP dan konfirmasi kehadiran otomatis",
                "Bisa diakses tanpa install aplikasi tambahan",
                "Revisi desain sebelum undangan final dikirim",
              ].map((f) => (
                <li key={f} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gold" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[20px] border border-border bg-surface p-8">
            <p className="mb-4 font-display text-lg font-medium">
              &quot;Tamu-tamu jadi lebih mudah konfirmasi kehadiran lewat undangan digitalnya.&quot;
            </p>
            <p className="text-[13.5px] text-text-dimmer">Nama Klien — Pengantin, Jakarta</p>
          </div>
        </div>
      </section>

      {/* SISTEM */}
      <section id="sistem" className="wrap scroll-mt-32 pb-24">
        <div className="reveal grid grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
          <div className="order-2 rounded-[20px] border border-border bg-surface p-8 md:order-1">
            <p className="mb-4 font-display text-lg font-medium">
              &quot;Pencatatan stok toko kami jadi jauh lebih rapi sejak pakai sistemnya.&quot;
            </p>
            <p className="text-[13.5px] text-text-dimmer">Nama Klien — Pemilik Toko, Bandung</p>
          </div>
          <div className="order-1 md:order-2">
            <span className="mb-4 inline-block rounded-md bg-gold/10 px-2.5 py-1 font-mono text-[11px] text-gold">
              02 · SISTEM SEDERHANA
            </span>
            <h2 className="mb-4 font-display text-2xl font-semibold sm:text-3xl">
              Sistem ringan untuk kebutuhan usaha sehari-hari.
            </h2>
            <p className="mb-6 text-text-dim">
              Kasir, inventaris, hingga formulir pendaftaran online — dibangun
              sederhana dan mudah dipakai tanpa perlu pelatihan panjang.
            </p>
            <ul className="space-y-3 text-[15px] text-text-dim">
              {[
                "Antarmuka sederhana, mudah dipelajari tim Anda",
                "Data tersimpan aman dan bisa diakses kapan saja",
                "Laporan otomatis untuk membantu pengambilan keputusan",
                "Pendampingan penggunaan setelah sistem selesai",
              ].map((f) => (
                <li key={f} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gold" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* TUGAS */}
      <section id="tugas" className="wrap scroll-mt-32 pb-24">
        <div className="reveal grid grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
          <div>
            <span className="mb-4 inline-block rounded-md bg-gold/10 px-2.5 py-1 font-mono text-[11px] text-gold">
              03 · TUGAS SEKOLAH &amp; KULIAH
            </span>
            <h2 className="mb-4 font-display text-2xl font-semibold sm:text-3xl">
              Makalah, laporan, slide, hingga tugas akhir.
            </h2>
            <p className="mb-6 text-text-dim">
              Dikerjakan sesuai instruksi dosen/guru dan format yang diminta,
              dengan target waktu yang jelas sejak awal.
            </p>
            <ul className="space-y-3 text-[15px] text-text-dim">
              {[
                "Format mengikuti pedoman sekolah/kampus masing-masing",
                "Konsultasi topik dan outline sebelum dikerjakan",
                "Revisi jika ada bagian yang perlu disesuaikan",
                "Kerahasiaan data dan tugas Anda terjaga",
              ].map((f) => (
                <li key={f} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gold" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[20px] border border-border bg-surface p-8">
            <p className="mb-4 font-display text-lg font-medium">
              &quot;Laporan praktikum selesai rapi dan tepat waktu, sangat membantu di tengah deadline.&quot;
            </p>
            <p className="text-[13.5px] text-text-dimmer">Nama Klien — Mahasiswa, Yogyakarta</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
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
