import SettingsClient from "./SettingsClient";

export default function AdminPengaturanPage() {
  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold">Pengaturan</h1>
      <p className="mb-8 text-sm text-text-dim">
        Nama situs, WhatsApp, email, dan alamat yang tampil di Navbar, Footer, dan halaman Kontak.
      </p>
      <SettingsClient />
    </div>
  );
}
