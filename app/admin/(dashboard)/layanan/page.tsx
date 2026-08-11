import ServicesClient from "./ServicesClient";

export default function AdminLayananPage() {
  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold">Layanan</h1>
      <p className="mb-8 text-sm text-text-dim">
        Ubah judul, deskripsi, poin fitur, dan testimoni tiap layanan di halaman /layanan.
      </p>
      <ServicesClient />
    </div>
  );
}
