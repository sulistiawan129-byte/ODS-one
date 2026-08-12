"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";
import ImageUploader from "@/components/admin/ImageUploader";
import { deleteMediaFile } from "@/lib/storage";

type GalleryItem = {
  id: string;
  category: string;
  title: string;
  image_url: string;
  sort_order: number;
};

export default function GalleryClient() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newItem, setNewItem] = useState({ category: "Undangan", title: "", image_url: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const supabase = supabaseBrowser();
    const { data } = await supabase.from("gallery").select("*").order("sort_order");
    setItems((data as GalleryItem[]) || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newItem.image_url) {
      setError("Upload foto terlebih dahulu.");
      return;
    }
    setSaving(true);
    setError("");
    const supabase = supabaseBrowser();
    const { error } = await supabase.from("gallery").insert({
      category: newItem.category,
      title: newItem.title || newItem.category,
      image_url: newItem.image_url,
      sort_order: items.length,
    });
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setNewItem({ category: "Undangan", title: "", image_url: "" });
    setShowForm(false);
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus foto ini dari galeri?")) return;
    const supabase = supabaseBrowser();
    const target = items.find((g) => g.id === id);
    const { error } = await supabase.from("gallery").delete().eq("id", id);
    if (error) {
      alert("Gagal menghapus foto: " + error.message);
      return;
    }
    if (target?.image_url) deleteMediaFile(target.image_url);
    load();
  }

  return (
    <div>
      <div className="mb-6 flex justify-end">
        <button
          onClick={() => setShowForm(true)}
          className="rounded-full bg-gradient-to-br from-indigo to-[#5c4de0] px-5 py-2.5 text-sm font-semibold text-white"
        >
          + Tambah Foto
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-text-dim">Memuat...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-text-dim">
          Belum ada foto. Selama belum ada, halaman /galeri menampilkan pratinjau placeholder.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((g) => (
            <div key={g.id} className="overflow-hidden rounded-2xl border border-border bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.image_url} alt={g.title} className="h-32 w-full object-cover" />
              <div className="p-3">
                <span className="mb-1 block font-mono text-[10px] text-gold">{g.category.toUpperCase()}</span>
                <p className="mb-2 truncate text-xs font-medium">{g.title}</p>
                <button
                  onClick={() => handleDelete(g.id)}
                  className="w-full rounded-full border border-border-hi py-1.5 text-[11px] font-semibold hover:border-red-400 hover:text-red-300"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowForm(false)}>
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAdd}
            className="w-full max-w-sm rounded-2xl border border-border-hi bg-surface p-6"
          >
            <h3 className="mb-5 font-display text-lg font-semibold">Tambah Foto Galeri</h3>

            <div className="space-y-4">
              <label className="block text-sm">
                <span className="mb-1.5 block text-text-dim">Kategori</span>
                <select
                  value={newItem.category}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  className="input"
                >
                  <option>Undangan</option>
                  <option>Sistem</option>
                  <option>Tugas</option>
                </select>
              </label>

              <label className="block text-sm">
                <span className="mb-1.5 block text-text-dim">Judul Foto</span>
                <input
                  placeholder="Undangan Pernikahan — Tema Minimalis"
                  value={newItem.title}
                  onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                  className="input"
                />
              </label>

              <div>
                <span className="mb-1.5 block text-sm text-text-dim">Foto</span>
                <ImageUploader
                  folder="gallery"
                  onUploaded={(url) => setNewItem({ ...newItem, image_url: url })}
                />
              </div>
            </div>

            {error && <p className="mt-4 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 rounded-full border border-border-hi py-2.5 text-sm font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-full bg-gradient-to-br from-indigo to-[#5c4de0] py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
