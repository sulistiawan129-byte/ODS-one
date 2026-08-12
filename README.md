# ONE DIGITAL SOLUTION — Website Full-Stack

Website resmi jasa **ONE DIGITAL SOLUTION**: Undangan Digital, Sistem
Sederhana, dan Tugas Sekolah/Kuliah. Dibangun dengan **Next.js 14 (App
Router) + TypeScript + Tailwind CSS**, database **Supabase**, email
otomatis via **Gmail**, siap deploy ke **Vercel** lewat **GitHub**.

## Fitur

- 6 halaman publik: Beranda, Produk, Layanan, Galeri, Form Pemesanan, Kontak
- **Sistem Produksi Undangan Digital** di `/admin/undangan` — tim bisa
  bikin undangan digital (tema Elegan Jawa dengan efek buka amplop, musik
  latar bisa diupload sendiri, foto mempelai, ornamen sudut &amp; foto
  latar halaman yang bisa diupload sendiri, galeri lightbox, countdown,
  dan guest pass QR code), tiap undangan dapat link publik sendiri
  (`/u/nama-slug`), lengkap dengan RSVP, buku tamu, cek-in tamu via kode
  QR, dan generator broadcast WhatsApp personal per tamu
- **Admin Dashboard** di `/admin` — login, lalu kelola Produk, Layanan,
  Galeri (upload foto), Pesanan masuk, Pesan Kontak, dan Pengaturan
  (nama situs, WhatsApp, email, alamat) — semua tersinkron langsung ke
  website tanpa perlu ubah kode atau deploy ulang
- Upload foto sudah proper: validasi tipe & ukuran file, **kompresi +
  resize otomatis di browser** sebelum diunggah, foto lama otomatis
  terhapus saat diganti/dihapus, dan ditampilkan lewat `next/image` di
  halaman publik (lazy-load, ukuran teroptimasi — bagus untuk SEO)
- Desain futuristik: efek spotlight, rotating text, animasi scroll, counter
- Form Pemesanan & Kontak tersimpan otomatis ke Supabase
- Notifikasi email otomatis lewat Gmail ke admin + email konfirmasi ke pelanggan
- SEO aktif: metadata per halaman, Open Graph, JSON-LD (Organization &
  FAQPage), `sitemap.xml`, `robots.txt`, canonical URL

## Struktur Folder

```
app/
  layout.tsx           -> layout root (font, SEO global) — tanpa navbar/footer
  (site)/               -> halaman publik (URL tetap /, /produk, dst — nama
                            folder dalam kurung tidak muncul di URL)
    layout.tsx           -> bawa Navbar, Footer, ambil data settings
    page.tsx              -> Landing Page
    produk/, layanan/, galeri/, pemesanan/, kontak/
  admin/                -> Admin Dashboard
    login/page.tsx        -> halaman login
    (dashboard)/           -> halaman setelah login (pakai sidebar)
      layout.tsx            -> sidebar admin + tombol keluar
      page.tsx               -> ringkasan/dashboard
      produk/, layanan/, galeri/, pesanan/, pesan/, pengaturan/
  api/pemesanan/, api/kontak/   -> API insert data + kirim email
  sitemap.ts, robots.ts
middleware.ts          -> melindungi /admin, wajib login
components/            -> Navbar, Footer, RotatingWord, Counter, dll.
components/admin/      -> ImageUploader (upload ke Supabase Storage)
lib/                   -> supabaseClient (publik), supabaseAdmin (server),
                           supabaseBrowser & supabaseServer (auth admin), email.ts
supabase/schema.sql    -> Skema database + Storage bucket, siap pakai
```


## 1. Setup Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** → New query → tempel isi file `supabase/schema.sql` → **Run**.
   Ini akan membuat tabel `products`, `orders`, `messages`, mengaktifkan
   Row Level Security, dan mengisi data produk contoh.
3. Buka **Project Settings → API**, catat:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role key` → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ rahasia, jangan
     pernah dipakai di kode client/browser)

## 2. Buat Akun Admin (untuk login ke /admin)

1. Di Supabase Dashboard → **Authentication → Users → Add user**.
2. Isi email & password yang akan Anda pakai login ke Admin Dashboard →
   centang **Auto Confirm User** → Create user.
3. Itu saja — siapa pun yang bisa login dengan akun ini otomatis punya
   akses penuh ke `/admin` (tambah/ubah/hapus produk, layanan, galeri,
   lihat pesanan & pesan, ubah pengaturan).
4. Mau tambah admin lain? Ulangi langkah 1-2 dengan email berbeda.

> Storage bucket bernama **media** (tempat foto produk & galeri disimpan)
> otomatis dibuat saat Anda menjalankan `supabase/schema.sql` di langkah
> sebelumnya — tidak perlu setup manual tambahan.

## 3. Setup Email (Gmail)

Website ini mengirim email lewat akun **Gmail** biasa (gratis, tidak perlu
daftar layanan pihak ketiga), menggunakan **App Password** — kode 16 huruf
khusus untuk aplikasi, bukan password akun Gmail Anda.

1. Pastikan **Verifikasi 2 Langkah** sudah aktif di akun Gmail yang akan
   dipakai mengirim email (App Password hanya bisa dibuat jika ini aktif):
   `myaccount.google.com/security` → **Verifikasi 2 Langkah** → aktifkan.
2. Buat App Password: buka
   [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
   → beri nama bebas, misal "ONE Digital Solution Website" → klik **Buat**.
   Google akan menampilkan kode 16 huruf (contoh: `abcd efgh ijkl mnop`).
3. Isi environment variable:
   - `GMAIL_USER` → alamat Gmail Anda, misal `usahaanda@gmail.com`
   - `GMAIL_APP_PASSWORD` → kode 16 huruf tadi (boleh dengan atau tanpa spasi)
   - `ADMIN_EMAIL` → email tujuan notifikasi pesanan/pesan baru (boleh sama
     dengan `GMAIL_USER`, atau email lain yang Anda pantau)

> Jika `GMAIL_USER` / `GMAIL_APP_PASSWORD` belum diisi, form tetap
> berfungsi dan data tetap tersimpan ke Supabase — hanya notifikasi email
> yang tidak terkirim.

> **Catatan:** akun Gmail gratis punya batas kirim ±500 email/hari, jauh
> lebih dari cukup untuk notifikasi pesanan sehari-hari. Kalau nanti
> volumenya sangat besar, tinggal ganti isi `lib/email.ts` ke layanan
> email khusus (Resend, SendGrid, dll) tanpa mengubah bagian lain.

## 4. Jalankan di Komputer Lokal

```bash
npm install
cp .env.example .env.local   # lalu isi semua variabelnya
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) untuk situs publik, dan
[http://localhost:3000/admin](http://localhost:3000/admin) untuk Admin Dashboard.

## 5. Push ke GitHub

```bash
git init
git add .
git commit -m "Initial commit - ONE DIGITAL SOLUTION website"
git branch -M main
git remote add origin https://github.com/USERNAME/one-digital-solution.git
git push -u origin main
```

## 6. Deploy ke Vercel

1. Buka [vercel.com](https://vercel.com) → **Add New Project** → Import
   repository GitHub Anda.
2. Saat konfigurasi, buka bagian **Environment Variables** dan isi semua
   variabel dari `.env.example` (nilai asli, bukan contoh).
3. Klik **Deploy**. Vercel otomatis mendeteksi Next.js.
4. Setelah selesai, situs Anda live di `https://nama-project.vercel.app`,
   dan Admin Dashboard di `https://nama-project.vercel.app/admin`.
5. Perbarui `NEXT_PUBLIC_SITE_URL` di Environment Variables Vercel sesuai
   domain final Anda (termasuk jika nanti pakai domain sendiri), lalu
   **Redeploy** agar sitemap & SEO memakai URL yang benar.

## 7. Setelah Live — Checklist SEO

- Daftarkan situs ke [Google Search Console](https://search.google.com/search-console),
  verifikasi kepemilikan, lalu submit `https://domain-anda.com/sitemap.xml`.
- Pastikan setiap halaman produk/layanan punya deskripsi yang jelas
  (sudah otomatis dari `metadata` di setiap `page.tsx`).
- Tambahkan situs ke Google Business Profile agar makin mudah ditemukan
  untuk pencarian lokal ("jasa undangan digital Jakarta", dsb).
- Upload foto asli lewat Admin Dashboard → Galeri — gambar nyata membantu
  SEO dan kepercayaan calon klien, menggantikan placeholder bawaan.

## 8. Cara Pakai Admin Dashboard

Buka `/admin`, login pakai akun yang dibuat di langkah 2. Menu yang tersedia:

| Menu | Fungsi |
|---|---|
| **Dashboard** | Ringkasan jumlah pesanan baru, total pesanan, pesan kontak, produk aktif |
| **Produk** | Tambah/ubah/hapus produk & harga, termasuk upload foto produk |
| **Layanan** | Ubah judul, deskripsi, poin fitur, dan testimoni di halaman /layanan |
| **Galeri** | Upload/hapus foto hasil kerja yang tampil di halaman /galeri |
| **Pesanan** | Lihat detail tiap pesanan masuk, ubah status (baru/diproses/selesai/batal), chat langsung ke WhatsApp klien |
| **Pesan Kontak** | Lihat pesan dari form /kontak, balas via email |
| **Pengaturan** | Ubah nama situs, WhatsApp, email, dan alamat — otomatis update di Navbar, Footer, dan halaman Kontak |

Semua perubahan **langsung tampil di website** tanpa perlu push ke GitHub
atau deploy ulang — karena datanya diambil langsung dari Supabase setiap
kali halaman dibuka.

## 9. Cara Bikin Undangan Digital

1. Buka `/admin/undangan` → **Buat Undangan Baru**.
2. Isi data mempelai (termasuk foto masing-masing), waktu &amp; tempat
   acara, foto sampul &amp; galeri, musik latar (upload file sendiri, atau
   biarkan kosong untuk pakai nada ambient otomatis), kisah cinta
   (opsional), dan info amplop digital (opsional).
3. Link undangan (slug) otomatis dibuat dari nama mempelai — bisa diedit
   manual kalau mau alamat yang lebih pendek.
4. Simpan → centang **Publikasikan** → undangan langsung bisa diakses di
   `namawebsite-anda.com/u/nama-slug`.
5. Buka menu **Tamu &amp; WA** untuk tambah daftar tamu (satu-satu atau
   sekaligus banyak), lalu klik **Kirim WA** di tiap tamu — pesan sudah
   otomatis terisi nama tamu dan link undangan pribadi mereka
   (`/u/slug?to=NamaTamu`), tinggal klik kirim di WhatsApp.
6. Pantau siapa saja yang sudah konfirmasi kehadiran di tab **RSVP Masuk**
   pada halaman yang sama. Tamu yang konfirmasi "Hadir" otomatis dapat
   kode &amp; QR "Guest Pass" — di hari-H, cocokkan kode ini dengan yang
   tampil di tab RSVP Masuk lalu centang **Check-in** untuk menandai tamu
   sudah datang.

**Menambah tema baru:** setiap tema adalah 1 folder di
`components/themes/nama-tema/` (komponen React + `theme.config.ts`) plus
aset visualnya di `public/themes/nama-tema/`. Setelah folder tema baru
siap, daftarkan di `components/themes/registry.tsx` supaya muncul sebagai
pilihan di form admin.

## Teknologi

- [Next.js 14](https://nextjs.org/) (App Router, TypeScript)
- [Tailwind CSS](https://tailwindcss.com/)
- [Supabase](https://supabase.com/) (PostgreSQL + RLS + Storage + Auth via `@supabase/ssr`)
- [Nodemailer](https://nodemailer.com/) + Gmail App Password (email transaksional)
- [Vercel](https://vercel.com/) (hosting & deployment)

## 10. Pemeliharaan Preventif

Beberapa hal yang sudah dibangun untuk mencegah masalah, dan yang perlu
dicek berkala:

**Sudah otomatis (tidak perlu tindakan):**
- Semua penghapusan foto/file di storage baru terjadi **setelah** perubahan
  berhasil tersimpan ke database — kalau gagal simpan, file tidak ikut hilang.
- Semua tombol simpan/hapus/update di Admin Dashboard sekarang menampilkan
  peringatan kalau gagal, bukan diam-diam gagal tanpa pemberitahuan.
- Form Undangan akan **memperingatkan sebelum menutup tab** kalau ada
  perubahan (termasuk foto yang sudah terupload) yang belum diklik "Simpan".
- Menghapus Produk/Foto Galeri/Undangan otomatis membersihkan file terkait
  di storage, supaya tidak menumpuk.

**Perlu dicek manual secara berkala (disarankan tiap bulan):**
- **Audit file yatim di storage** — jalankan script berikut dari komputer
  Anda (butuh Node.js terinstal):
  ```bash
  npm install @supabase/supabase-js
  SUPABASE_SERVICE_ROLE_KEY=xxx NEXT_PUBLIC_SUPABASE_URL=xxx node scripts/check-orphaned-media.mjs
  ```
  Ganti `xxx` dengan nilai dari `.env.local` Anda. Script ini **hanya
  membaca** data dan melaporkan file yang tidak terpakai — aman dijalankan
  kapan saja. Tambahkan `--delete` di akhir perintah kalau sudah yakin mau
  benar-benar menghapus file yatim yang ditemukan.
- **Pantau kuota Supabase Storage** (Dashboard → Settings → Usage). Tier
  gratis Supabase punya batas 1GB. Dengan foto yang sudah otomatis
  dikompres (~1MB per foto), itu setara ratusan undangan/produk sebelum
  perlu upgrade — tapi tetap baik dicek berkala kalau bisnis berkembang
  cepat.
- **Cek log error di Vercel** (Dashboard project → Logs) sesekali, untuk
  menangkap error yang mungkin tidak langsung terlihat di UI.
