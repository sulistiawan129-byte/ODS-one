import type { Metadata } from "next";
import Image from "next/image";
import { supabase } from "@/lib/supabaseClient";

// Selalu ambil data terbaru dari Supabase setiap halaman dibuka.
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Galeri",
  description:
    "Contoh hasil karya ONE DIGITAL SOLUTION: undangan digital, sistem sederhana, dan tugas sekolah/kuliah yang telah kami kerjakan.",
  alternates: { canonical: "/galeri" },
};

type GalleryItem = {
  id: string;
  category: string;
  title: string;
  image_url: string;
};

const placeholderGradients = [
  "from-indigo/30 to-transparent",
  "from-gold/30 to-transparent",
  "from-emerald-400/20 to-transparent",
];

async function getGallery(): Promise<GalleryItem[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("gallery")
      .select("id, category, title, image_url")
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return data as GalleryItem[];
  } catch {
    return [];
  }
}

export default async function GaleriPage() {
  const gallery = await getGallery();
  const hasRealPhotos = gallery.length > 0;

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
          {!hasRealPhotos && (
            <p className="mt-4 text-text-dim">
              Foto asli belum ditambahkan. Upload foto hasil karya lewat Admin
              Dashboard (menu Galeri) agar tampil di sini.
            </p>
          )}
        </div>
      </section>

      <section className="wrap pb-28">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {hasRealPhotos
            ? gallery.map((g) => (
                <div
                  key={g.id}
                  className="reveal group overflow-hidden rounded-[18px] border border-border bg-surface"
                >
                  <div className="relative h-52 overflow-hidden bg-surface-hi">
                    <Image
                      src={g.image_url}
                      alt={g.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <span className="mb-2 inline-block rounded-md bg-white/5 px-2.5 py-1 font-mono text-[10.5px] text-text-dim">
                      {g.category.toUpperCase()}
                    </span>
                    <h3 className="font-medium">{g.title}</h3>
                  </div>
                </div>
              ))
            : [
                { cat: "Undangan", title: "Undangan Pernikahan — Tema Minimalis" },
                { cat: "Undangan", title: "Undangan Khitan — Tema Ceria" },
                { cat: "Undangan", title: "Undangan Ulang Tahun Anak" },
                { cat: "Sistem", title: "Dashboard Kasir Toko" },
                { cat: "Sistem", title: "Sistem Inventaris Gudang" },
                { cat: "Tugas", title: "Slide Presentasi Tugas Kuliah" },
              ].map((g, i) => (
                <div
                  key={g.title}
                  className="reveal group overflow-hidden rounded-[18px] border border-border bg-surface"
                >
                  <div
                    className={`flex h-52 items-center justify-center bg-gradient-to-br ${placeholderGradients[i % 3]} bg-surface-hi transition-transform duration-500 group-hover:scale-105`}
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
