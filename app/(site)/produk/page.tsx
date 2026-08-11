import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabaseClient";
import { fallbackProducts, type Product } from "@/lib/products";

// Selalu ambil data terbaru dari Supabase setiap halaman dibuka — jangan
// pakai versi yang di-cache saat build, supaya perubahan dari Admin
// Dashboard langsung tampil tanpa perlu deploy ulang.
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Produk & Daftar Harga",
  description:
    "Daftar harga undangan digital pernikahan, khitan, ulang tahun, sistem sederhana (kasir, inventaris, pendaftaran), dan jasa tugas sekolah/kuliah.",
  alternates: { canonical: "/produk" },
};

const categoryLabel: Record<string, string> = {
  undangan: "Undangan Digital",
  sistem: "Sistem Sederhana",
  tugas: "Tugas Sekolah & Kuliah",
};

async function getProducts(): Promise<Product[]> {
  if (!supabase) return fallbackProducts;
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("category", { ascending: true });
    if (error || !data || data.length === 0) return fallbackProducts;
    return data as Product[];
  } catch {
    return fallbackProducts;
  }
}

function formatRupiah(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
}

export default async function ProdukPage() {
  const products = await getProducts();
  const categories = ["undangan", "sistem", "tugas"] as const;

  return (
    <div className="pt-[160px]">
      <section className="wrap pb-16">
        <div className="reveal mb-4 max-w-xl">
          <span className="mb-4 inline-block rounded-full border border-border-hi px-3.5 py-1.5 font-mono text-xs text-text-dim">
            PRODUK &amp; HARGA
          </span>
          <h1 className="font-display text-[clamp(30px,4vw,48px)] font-semibold leading-tight">
            Harga transparan, tanpa biaya tersembunyi.
          </h1>
          <p className="mt-4 text-text-dim">
            Semua harga bisa disesuaikan dengan kompleksitas kebutuhan Anda.
            Konsultasikan dulu, gratis, sebelum menentukan paket.
          </p>
        </div>
      </section>

      {categories.map((cat) => {
        const items = products.filter((p) => p.category === cat);
        if (items.length === 0) return null;
        return (
          <section key={cat} className="wrap pb-20">
            <h2 className="reveal mb-6 font-display text-2xl font-semibold">
              {categoryLabel[cat]}
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((p) => (
                <div
                  key={p.id}
                  className="spotlight-card reveal flex flex-col overflow-hidden rounded-[18px] border border-border bg-surface"
                >
                  {p.image_url && (
                    <div className="relative h-40 w-full">
                      <Image
                        src={p.image_url}
                        alt={p.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="mb-2.5 font-display text-[17px] font-semibold">{p.name}</h3>
                    <p className="mb-5 flex-1 text-[14px] text-text-dim">{p.description}</p>
                    <div className="mb-4 font-mono text-lg font-semibold text-gold">
                      {p.price_label || formatRupiah(p.price_from)}
                    </div>
                    <Link
                      href={`/pemesanan?type=${cat}&produk=${encodeURIComponent(p.name)}`}
                      className="rounded-full border border-border-hi px-4 py-2.5 text-center text-[13.5px] font-semibold transition-colors hover:border-gold hover:text-gold"
                    >
                      Pesan Sekarang
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
