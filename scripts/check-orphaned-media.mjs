/**
 * Script pencegahan: cari file di Supabase Storage (bucket "media") yang
 * TIDAK direferensikan oleh data apa pun di database — biasanya sisa dari
 * upload yang batal disimpan, sesi yang terputus, atau bug yang belum
 * ketahuan. Aman dijalankan kapan saja, hanya MEMBACA data secara default.
 *
 * Cara pakai:
 *   1. Isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di bawah (atau lewat
 *      environment variable), bisa disalin dari .env.local project ini.
 *   2. Jalankan:  node scripts/check-orphaned-media.mjs
 *   3. Untuk BENAR-BENAR menghapus file yatim yang ditemukan, jalankan
 *      dengan flag:  node scripts/check-orphaned-media.mjs --delete
 *      (selalu jalankan dulu TANPA --delete untuk review daftar filenya)
 *
 * Rekomendasi: jalankan ini rutin (mis. sebulan sekali) sebagai bagian
 * dari maintenance, terutama setelah banyak aktivitas hapus produk/
 * galeri/undangan.
 */

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SHOULD_DELETE = process.argv.includes("--delete");

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    "❌ Isi dulu NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY sebagai environment variable.\n" +
      "   Contoh: SUPABASE_SERVICE_ROLE_KEY=xxx NEXT_PUBLIC_SUPABASE_URL=xxx node scripts/check-orphaned-media.mjs"
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const BUCKET = "media";

// Kolom-kolom di database yang menyimpan URL file di bucket "media".
// Kalau nanti nambah field foto/media baru, daftarkan juga di sini supaya
// script ini tetap akurat.
const SOURCES = [
  { table: "products", columns: ["image_url"] },
  { table: "gallery", columns: ["image_url"] },
  {
    table: "invitations",
    columns: [
      "cover_photo_url",
      "groom_photo_url",
      "bride_photo_url",
      "music_url",
      "background_photo_url",
      "ornament_url",
    ],
    jsonArrayColumns: ["gallery"], // kolom jsonb berisi array URL
  },
];

function pathFromUrl(url) {
  if (!url || typeof url !== "string") return null;
  const marker = `/object/public/${BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + marker.length));
}

async function listAllFiles(prefix = "") {
  const files = [];
  const { data, error } = await supabase.storage.from(BUCKET).list(prefix, { limit: 1000 });
  if (error) {
    console.error(`Gagal list folder "${prefix}":`, error.message);
    return files;
  }
  for (const item of data) {
    const fullPath = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.id === null) {
      // folder (tidak punya "id"), telusuri isinya
      const nested = await listAllFiles(fullPath);
      files.push(...nested);
    } else {
      files.push(fullPath);
    }
  }
  return files;
}

async function getReferencedPaths() {
  const referenced = new Set();

  for (const source of SOURCES) {
    const columns = [...source.columns, ...(source.jsonArrayColumns || [])];
    const { data, error } = await supabase.from(source.table).select(columns.join(","));
    if (error) {
      console.error(`Gagal baca tabel "${source.table}":`, error.message);
      continue;
    }
    for (const row of data || []) {
      for (const col of source.columns) {
        const p = pathFromUrl(row[col]);
        if (p) referenced.add(p);
      }
      for (const col of source.jsonArrayColumns || []) {
        const arr = Array.isArray(row[col]) ? row[col] : [];
        for (const url of arr) {
          const p = pathFromUrl(url);
          if (p) referenced.add(p);
        }
      }
    }
  }

  return referenced;
}

async function main() {
  console.log("🔍 Memindai bucket storage dan database...\n");

  const [allFiles, referencedPaths] = await Promise.all([listAllFiles(), getReferencedPaths()]);

  const orphaned = allFiles.filter((f) => !referencedPaths.has(f));

  console.log(`Total file di storage : ${allFiles.length}`);
  console.log(`Total file terpakai   : ${referencedPaths.size}`);
  console.log(`File YATIM ditemukan  : ${orphaned.length}\n`);

  if (orphaned.length === 0) {
    console.log("✅ Bersih — tidak ada file yatim yang ditemukan.");
    return;
  }

  console.log("Daftar file yatim:");
  orphaned.forEach((f) => console.log(`  - ${f}`));

  if (!SHOULD_DELETE) {
    console.log(
      "\nℹ️  Ini baru mode review (tidak ada yang dihapus). Kalau daftar di atas sudah dicek dan " +
        "yakin aman dihapus, jalankan ulang dengan tambahan flag --delete."
    );
    return;
  }

  console.log("\n🗑️  Menghapus file yatim...");
  const { error } = await supabase.storage.from(BUCKET).remove(orphaned);
  if (error) {
    console.error("Gagal menghapus:", error.message);
    process.exit(1);
  }
  console.log(`✅ ${orphaned.length} file yatim berhasil dihapus.`);
}

main();
