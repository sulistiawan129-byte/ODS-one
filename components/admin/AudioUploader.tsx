"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

const MAX_SIZE_MB = 10;
const ALLOWED_TYPES = ["audio/mpeg", "audio/mp4", "audio/ogg", "audio/wav", "audio/x-m4a", "audio/webm"];

// Upload file musik ke Supabase Storage (bucket "media"). Berbeda dari
// ImageUploader: tidak ada kompresi (audio tidak bisa dikompres aman di
// browser tanpa library berat), hanya validasi tipe & ukuran file.
export default function AudioUploader({
  currentUrl,
  onUploaded,
  onRemoved,
}: {
  currentUrl?: string | null;
  onUploaded: (url: string) => void;
  onRemoved?: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [current, setCurrent] = useState<string | null>(currentUrl || null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Format tidak didukung. Gunakan MP3, WAV, M4A, atau OGG.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`Ukuran file terlalu besar (maks ${MAX_SIZE_MB}MB).`);
      e.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const supabase = supabaseBrowser();
      const ext = file.name.split(".").pop() || "mp3";
      const path = `invitations/music/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("media")
        .upload(path, file, { upsert: false, contentType: file.type });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("media").getPublicUrl(path);
      setCurrent(data.publicUrl);
      onUploaded(data.publicUrl);
    } catch (err: any) {
      setError(err.message || "Gagal upload musik.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div>
      {current && (
        <div className="mb-3 flex items-center gap-3 rounded-lg border border-border-hi bg-surface-hi p-3">
          <audio controls src={current} className="h-9 flex-1" />
          <button
            type="button"
            onClick={() => {
              setCurrent(null);
              onRemoved?.();
            }}
            className="rounded-full border border-border-hi px-3 py-1.5 text-xs hover:border-red-400 hover:text-red-300"
          >
            Hapus
          </button>
        </div>
      )}
      <label className="flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-border-hi px-4 py-3 text-sm text-text-dim transition-colors hover:border-gold hover:text-gold">
        {uploading ? "Mengunggah..." : current ? "Ganti Musik" : "Upload Musik Latar"}
        <input
          type="file"
          accept="audio/mpeg,audio/mp4,audio/ogg,audio/wav,audio/x-m4a,audio/webm"
          className="hidden"
          onChange={handleFile}
          disabled={uploading}
        />
      </label>
      <p className="mt-1.5 text-[11px] text-text-dimmer">
        MP3/WAV/M4A/OGG, maks {MAX_SIZE_MB}MB. Pastikan Anda punya hak pakai musik ini
        (lagu bebas royalti, atau lisensi yang sudah Anda miliki).
      </p>
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
    </div>
  );
}
