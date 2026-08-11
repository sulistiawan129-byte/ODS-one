# ONE DIGITAL SOLUTION — Website Full-Stack

Website resmi jasa **ONE DIGITAL SOLUTION**: Undangan Digital, Sistem
Sederhana, dan Tugas Sekolah/Kuliah. Dibangun dengan **Next.js 14 (App
Router) + TypeScript + Tailwind CSS**, database **Supabase**, email
otomatis via **Gmail**, siap deploy ke **Vercel** lewat **GitHub**.

## Fitur

- 6 halaman: Beranda, Produk, Layanan, Galeri, Form Pemesanan, Kontak
- Desain futuristik: efek spotlight, rotating text, animasi scroll, counter
- Form Pemesanan & Kontak tersimpan otomatis ke Supabase
- Notifikasi email otomatis ke admin + email konfirmasi ke pelanggan
- SEO aktif: metadata per halaman, Open Graph, JSON-LD (Organization &
  FAQPage), `sitemap.xml`, `robots.txt`, canonical URL
- Data produk bisa diedit langsung dari Supabase tanpa ubah kode

## Struktur Folder

```
app/
  layout.tsx        -> layout utama + SEO global
  page.tsx           -> Landing Page
  produk/page.tsx     -> Produk & harga (ambil data dari Supabase)
  layanan/page.tsx    -> Detail layanan + FAQ
  galeri/page.tsx     -> Galeri hasil kerja
  pemesanan/          -> Form pemesanan (page + OrderForm)
  kontak/             -> Form kontak (page + ContactForm)
  api/pemesanan/      -> API insert pesanan + kirim email
  api/kontak/         -> API insert pesan + kirim email
  sitemap.ts, robots.ts
components/          -> Navbar, Footer, RotatingWord, Counter, dll.
lib/                 -> supabaseClient (publik), supabaseAdmin (server saja), email.ts
supabase/schema.sql  -> Skema database siap pakai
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

## 2. Setup Email (Gmail)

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

## 3. Jalankan di Komputer Lokal

```bash
npm install
cp .env.example .env.local   # lalu isi semua variabelnya
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

## 4. Push ke GitHub

```bash
git init
git add .
git commit -m "Initial commit - ONE DIGITAL SOLUTION website"
git branch -M main
git remote add origin https://github.com/USERNAME/one-digital-solution.git
git push -u origin main
```

## 5. Deploy ke Vercel

1. Buka [vercel.com](https://vercel.com) → **Add New Project** → Import
   repository GitHub Anda.
2. Saat konfigurasi, buka bagian **Environment Variables** dan isi semua
   variabel dari `.env.example` (nilai asli, bukan contoh).
3. Klik **Deploy**. Vercel otomatis mendeteksi Next.js.
4. Setelah selesai, situs Anda live di `https://nama-project.vercel.app`.
5. Perbarui `NEXT_PUBLIC_SITE_URL` di Environment Variables Vercel sesuai
   domain final Anda (termasuk jika nanti pakai domain sendiri), lalu
   **Redeploy** agar sitemap & SEO memakai URL yang benar.

## 6. Setelah Live — Checklist SEO

- Daftarkan situs ke [Google Search Console](https://search.google.com/search-console),
  verifikasi kepemilikan, lalu submit `https://domain-anda.com/sitemap.xml`.
- Pastikan setiap halaman produk/layanan punya deskripsi yang jelas
  (sudah otomatis dari `metadata` di setiap `page.tsx`).
- Tambahkan situs ke Google Business Profile agar makin mudah ditemukan
  untuk pencarian lokal ("jasa undangan digital Jakarta", dsb).
- Ganti gambar placeholder di halaman Galeri dengan foto/screenshot hasil
  kerja asli — gambar nyata membantu SEO dan kepercayaan calon klien.

## 7. Mengubah Data Produk & Harga

Tidak perlu edit kode. Buka **Supabase → Table Editor → products**, lalu
tambah/ubah baris data. Halaman `/produk` otomatis menampilkan data
terbaru setiap kali di-build ulang (Vercel akan build ulang otomatis
setiap kali Anda push ke GitHub; untuk update instan tanpa push, aktifkan
`export const revalidate = 60` di `app/produk/page.tsx` jika ingin data
di-refresh berkala tanpa deploy ulang).

## 8. Mengubah Nomor WhatsApp / Kontak

Cari dan ganti `6281234567890`, `hello@onedigitalsolution.id`, dan alamat
di file: `components/Navbar.tsx`, `components/Footer.tsx`,
`app/page.tsx`, `app/kontak/page.tsx`.

## Teknologi

- [Next.js 14](https://nextjs.org/) (App Router, TypeScript)
- [Tailwind CSS](https://tailwindcss.com/)
- [Supabase](https://supabase.com/) (PostgreSQL + RLS)
- [Nodemailer](https://nodemailer.com/) + Gmail App Password (email transaksional)
- [Vercel](https://vercel.com/) (hosting & deployment)
