import { supabaseBrowser } from "@/lib/supabaseBrowser";

// Ambil path relatif dari URL publik Supabase Storage (bucket "media"),
// dipakai untuk menghapus file lama saat foto diganti atau data dihapus.
export function pathFromPublicUrl(url: string): string | null {
  const marker = "/object/public/media/";
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return url.slice(idx + marker.length);
}

// Hapus file dari bucket "media" berdasarkan URL publiknya. Best-effort —
// kalau gagal (mis. file sudah tidak ada), tidak melempar error ke pemanggil.
export async function deleteMediaFile(url?: string | null) {
  if (!url) return;
  const path = pathFromPublicUrl(url);
  if (!path) return;
  try {
    const supabase = supabaseBrowser();
    await supabase.storage.from("media").remove([path]);
  } catch {
    // diam-diam gagal, tidak kritis
  }
}
