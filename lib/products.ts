export type Product = {
  id: string;
  category: "undangan" | "sistem" | "tugas";
  name: string;
  description: string;
  price_from: number;
  price_label: string;
  image_url?: string | null;
  is_active?: boolean;
};

// Data cadangan (fallback) — dipakai jika tabel "products" di Supabase belum diisi
// atau environment variable Supabase belum dikonfigurasi. Setelah Supabase terisi,
// halaman /produk otomatis menampilkan data asli dari database.
export const fallbackProducts: Product[] = [
  {
    id: "undangan-pernikahan",
    category: "undangan",
    name: "Undangan Digital Pernikahan",
    description:
      "Undangan pernikahan online dengan galeri foto, love story, RSVP, hitung mundur, peta lokasi, dan amplop digital.",
    price_from: 75000,
    price_label: "Mulai Rp75.000",
  },
  {
    id: "undangan-khitan",
    category: "undangan",
    name: "Undangan Digital Khitanan",
    description:
      "Undangan khitan dengan tema ceria, informasi acara lengkap, RSVP, dan galeri foto anak yang berulang tahun.",
    price_from: 50000,
    price_label: "Mulai Rp50.000",
  },
  {
    id: "undangan-ulang-tahun",
    category: "undangan",
    name: "Undangan Digital Ulang Tahun",
    description:
      "Undangan ulang tahun dari anak-anak hingga dewasa, tema dapat disesuaikan, lengkap dengan konfirmasi kehadiran.",
    price_from: 40000,
    price_label: "Mulai Rp40.000",
  },
  {
    id: "undangan-lainnya",
    category: "undangan",
    name: "Undangan Acara Lainnya",
    description:
      "Aqiqah, syukuran, wisuda, hingga acara kantor — desain disesuaikan dengan kebutuhan acara Anda.",
    price_from: 45000,
    price_label: "Mulai Rp45.000",
  },
  {
    id: "sistem-umkm",
    category: "sistem",
    name: "Sistem Kasir / POS Sederhana",
    description:
      "Sistem kasir untuk toko atau UMKM: input transaksi, manajemen stok dasar, dan laporan penjualan harian.",
    price_from: 850000,
    price_label: "Mulai Rp850.000",
  },
  {
    id: "sistem-inventaris",
    category: "sistem",
    name: "Sistem Inventaris / Stok Barang",
    description:
      "Pencatatan barang masuk-keluar, notifikasi stok menipis, dan riwayat pergerakan stok yang rapi.",
    price_from: 950000,
    price_label: "Mulai Rp950.000",
  },
  {
    id: "sistem-pendaftaran",
    category: "sistem",
    name: "Sistem Pendaftaran Online",
    description:
      "Formulir pendaftaran digital untuk sekolah, kursus, atau event — data otomatis tersimpan dan mudah direkap.",
    price_from: 700000,
    price_label: "Mulai Rp700.000",
  },
  {
    id: "tugas-makalah",
    category: "tugas",
    name: "Bantuan Makalah & Laporan",
    description:
      "Penyusunan makalah, laporan praktikum, dan tugas tertulis sesuai kaidah akademik dan format yang diminta.",
    price_from: 35000,
    price_label: "Mulai Rp35.000",
  },
  {
    id: "tugas-presentasi",
    category: "tugas",
    name: "Presentasi & Slide Tugas",
    description:
      "Slide presentasi tugas sekolah/kuliah yang rapi, mudah dipahami, dan enak dilihat saat presentasi.",
    price_from: 30000,
    price_label: "Mulai Rp30.000",
  },
  {
    id: "tugas-akhir",
    category: "tugas",
    name: "Pendampingan Tugas Akhir/Skripsi",
    description:
      "Bantuan pengetikan, format, dan penyusunan bab sesuai pedoman kampus untuk tugas akhir atau skripsi.",
    price_from: 150000,
    price_label: "Mulai Rp150.000",
  },
];
