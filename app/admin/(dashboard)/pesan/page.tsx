import PesanClient from "./PesanClient";

export default function AdminPesanPage() {
  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold">Pesan Kontak</h1>
      <p className="mb-8 text-sm text-text-dim">Pesan yang dikirim lewat form di halaman /kontak.</p>
      <PesanClient />
    </div>
  );
}
