"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

const MAX_SIZE_MB = 8; // batas ukuran file ASLI sebelum dikompres
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Upload gambar ke Supabase Storage (bucket "media") dan kembalikan URL
// publiknya lewat callback onUploaded. Dipakai di form Produk & Galeri.
// Fitur: validasi tipe/ukuran file, kompresi + resize otomatis di browser
// sebelum upload. Penghapusan file LAMA ditangani oleh komponen pemanggil
// setelah perubahan benar-benar disimpan (lihat lib/storage.ts) — supaya
// foto lama tidak terhapus kalau pengguna batal menyimpan.
export default function ImageUploader({
  currentUrl,
  onUploaded,
  folder = "misc",
}: {
  currentUrl?: string | null;
  onUploaded: (url: string) => void;
  folder?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<string | null>(currentUrl || null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Format tidak didukung. Gunakan JPG, PNG, atau WEBP.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`Ukuran file terlalu besar (maks ${MAX_SIZE_MB}MB). Pilih foto lain atau kompres dulu.`);
      e.target.value = "";
      return;
    }

    setUploading(true);
    try {
      // Kompres + resize otomatis di browser sebelum upload — foto HP yang
      // biasanya 3-10MB dikecilkan ke maksimal ~1600px dan <1MB tanpa
      // penurunan kualitas yang terlihat, supaya halaman tetap cepat dimuat.
      const imageCompression = (await import("browser-image-compression")).default;
      const compressed = await imageCompression(file, {
        maxSizeMB: 1,
        maxWidthOrHeight: 1600,
        useWebWorker: true,
        fileType: file.type === "image/png" ? "image/png" : "image/jpeg",
      });

      const supabase = supabaseBrowser();
      const ext = compressed.type === "image/png" ? "png" : "jpg";
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("media")
        .upload(path, compressed, { upsert: false, contentType: compressed.type });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("media").getPublicUrl(path);
      setPreview(data.publicUrl);
      onUploaded(data.publicUrl);
    } catch (err: any) {
      setError(err.message || "Gagal upload gambar. Pastikan bucket 'media' sudah dibuat di Supabase Storage.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div>
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Pratinjau" className="mb-3 h-32 w-full rounded-lg object-cover" />
      )}
      <label className="flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-border-hi px-4 py-3 text-sm text-text-dim transition-colors hover:border-gold hover:text-gold">
        {uploading ? "Mengompres & mengunggah..." : preview ? "Ganti Gambar" : "Upload Gambar"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={handleFile}
          disabled={uploading}
        />
      </label>
      <p className="mt-1.5 text-[11px] text-text-dimmer">
        JPG/PNG/WEBP, maks {MAX_SIZE_MB}MB — otomatis dikompres sebelum diunggah.
      </p>
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
    </div>
  );
}
