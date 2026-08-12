import type { Metadata } from "next";
import OrderForm from "./OrderForm";

export const metadata: Metadata = {
  title: "Form Pemesanan",
  description:
    "Pesan jasa undangan digital, sistem sederhana, atau bantuan tugas sekolah/kuliah. Isi form pemesanan, tim kami akan menghubungi Anda dalam 1x24 jam.",
  alternates: { canonical: "/pemesanan" },
};

const typeLabel: Record<string, string> = {
  undangan: "Undangan Digital",
  sistem: "Sistem Sederhana",
  tugas: "Tugas Sekolah / Kuliah",
};

export default function PemesananPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const typeParam = typeof searchParams.type === "string" ? searchParams.type : undefined;
  const defaultType = typeParam ? typeLabel[typeParam] : undefined;
  const produkParam = typeof searchParams.produk === "string" ? decodeURIComponent(searchParams.produk) : undefined;

  return (
    <div className="pt-[160px]">
      <section className="wrap pb-16">
        <div className="reveal mx-auto max-w-xl text-center">
          <span className="mb-4 inline-block rounded-full border border-border-hi px-3.5 py-1.5 font-mono text-xs text-text-dim">
            FORM PEMESANAN
          </span>
          <h1 className="font-display text-[clamp(28px,3.8vw,44px)] font-semibold leading-tight">
            Ceritakan kebutuhan Anda.
          </h1>
          <p className="mt-4 text-text-dim">
            Isi form di bawah selengkap mungkin. Tim kami akan menghubungi
            Anda lewat WhatsApp untuk konfirmasi detail dan penawaran harga.
          </p>
        </div>
      </section>

      <section className="wrap pb-28">
        <div className="reveal mx-auto max-w-2xl">
          <OrderForm defaultType={defaultType} defaultEventType={produkParam} />
        </div>
      </section>
    </div>
  );
}
