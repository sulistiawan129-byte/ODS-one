export type ServiceItem = {
  id: string;
  tag: string;
  title: string;
  description: string;
  features: string[];
  testimonial_quote: string;
  testimonial_author: string;
};

// Data cadangan — dipakai kalau tabel "services" di Supabase belum diisi.
export const fallbackServices: ServiceItem[] = [
  {
    id: "undangan",
    tag: "01 · UNDANGAN DIGITAL",
    title: "Pernikahan, khitan, ulang tahun, dan acara lainnya.",
    description:
      "Undangan digital yang bisa dibagikan lewat WhatsApp atau media sosial, lengkap dengan RSVP, galeri foto, hitung mundur, dan peta lokasi acara.",
    features: [
      "Desain tema dapat disesuaikan dengan konsep acara",
      "Fitur RSVP dan konfirmasi kehadiran otomatis",
      "Bisa diakses tanpa install aplikasi tambahan",
      "Revisi desain sebelum undangan final dikirim",
    ],
    testimonial_quote: "Tamu-tamu jadi lebih mudah konfirmasi kehadiran lewat undangan digitalnya.",
    testimonial_author: "Nama Klien — Pengantin, Jakarta",
  },
  {
    id: "sistem",
    tag: "02 · SISTEM SEDERHANA",
    title: "Sistem ringan untuk kebutuhan usaha sehari-hari.",
    description:
      "Kasir, inventaris, hingga formulir pendaftaran online — dibangun sederhana dan mudah dipakai tanpa perlu pelatihan panjang.",
    features: [
      "Antarmuka sederhana, mudah dipelajari tim Anda",
      "Data tersimpan aman dan bisa diakses kapan saja",
      "Laporan otomatis untuk membantu pengambilan keputusan",
      "Pendampingan penggunaan setelah sistem selesai",
    ],
    testimonial_quote: "Pencatatan stok toko kami jadi jauh lebih rapi sejak pakai sistemnya.",
    testimonial_author: "Nama Klien — Pemilik Toko, Bandung",
  },
  {
    id: "tugas",
    tag: "03 · TUGAS SEKOLAH & KULIAH",
    title: "Makalah, laporan, slide, hingga tugas akhir.",
    description:
      "Dikerjakan sesuai instruksi dosen/guru dan format yang diminta, dengan target waktu yang jelas sejak awal.",
    features: [
      "Format mengikuti pedoman sekolah/kampus masing-masing",
      "Konsultasi topik dan outline sebelum dikerjakan",
      "Revisi jika ada bagian yang perlu disesuaikan",
      "Kerahasiaan data dan tugas Anda terjaga",
    ],
    testimonial_quote: "Laporan praktikum selesai rapi dan tepat waktu, sangat membantu di tengah deadline.",
    testimonial_author: "Nama Klien — Mahasiswa, Yogyakarta",
  },
];

export const faqs = [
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
