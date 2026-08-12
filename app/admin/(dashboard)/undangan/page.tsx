import UndanganListClient from "./UndanganListClient";

export default function AdminUndanganPage() {
  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold">Undangan Digital</h1>
      <p className="mb-8 text-sm text-text-dim">
        Buat dan kelola undangan digital untuk klien. Setiap undangan punya link unik sendiri.
      </p>
      <UndanganListClient />
    </div>
  );
}
