"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";
import ImageUploader from "@/components/admin/ImageUploader";
import { deleteMediaFile } from "@/lib/storage";

type Product = {
  id: string;
  category: "undangan" | "sistem" | "tugas";
  name: string;
  description: string;
  price_from: number;
  price_label: string;
  image_url: string | null;
  is_active: boolean;
};

const emptyForm = {
  id: "",
  category: "undangan" as Product["category"],
  name: "",
  description: "",
  price_from: 0,
  price_label: "",
  image_url: "" as string | null,
  is_active: true,
};

const categoryLabel: Record<string, string> = {
  undangan: "Undangan Digital",
  sistem: "Sistem Sederhana",
  tugas: "Tugas Sekolah & Kuliah",
};

export default function ProductsClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const supabase = supabaseBrowser();
    const { data } = await supabase.from("products").select("*").order("category");
    setProducts((data as Product[]) || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openNew() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  function openEdit(p: Product) {
    setForm({ ...p, id: p.id });
    setEditingId(p.id);
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const supabase = supabaseBrowser();

    const slug =
      editingId ||
      form.id ||
      form.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") + "-" + Date.now().toString(36);

    const payload = {
      id: slug,
      category: form.category,
      name: form.name,
      description: form.description,
      price_from: Number(form.price_from) || 0,
      price_label: form.price_label || `Mulai Rp${Number(form.price_from).toLocaleString("id-ID")}`,
      image_url: form.image_url || null,
      is_active: form.is_active,
    };

    const { error } = await supabase.from("products").upsert(payload);
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }

    // Hapus foto lama dari storage HANYA setelah perubahan berhasil
    // disimpan — supaya foto lama tidak hilang kalau pengguna batal.
    const original = products.find((p) => p.id === editingId);
    if (original?.image_url && original.image_url !== payload.image_url) {
      deleteMediaFile(original.image_url);
    }

    setShowForm(false);
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus produk ini?")) return;
    const supabase = supabaseBrowser();
    const target = products.find((p) => p.id === id);
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      alert("Gagal menghapus produk: " + error.message);
      return;
    }
    if (target?.image_url) deleteMediaFile(target.image_url);
    load();
  }

  return (
    <div>
      <div className="mb-6 flex justify-end">
        <button
          onClick={openNew}
          className="rounded-full bg-gradient-to-br from-indigo to-[#5c4de0] px-5 py-2.5 text-sm font-semibold text-white"
        >
          + Tambah Produk
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-text-dim">Memuat...</p>
      ) : products.length === 0 ? (
        <p className="text-sm text-text-dim">Belum ada produk. Klik &quot;Tambah Produk&quot; untuk mulai.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <div key={p.id} className="overflow-hidden rounded-2xl border border-border bg-surface">
              {p.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image_url} alt={p.name} className="h-32 w-full object-cover" />
              )}
              <div className="p-5">
                <span className="mb-2 inline-block rounded-md bg-gold/10 px-2 py-0.5 font-mono text-[10px] text-gold">
                  {categoryLabel[p.category]}
                </span>
                <h3 className="mb-1 font-semibold">{p.name}</h3>
                <p className="mb-3 line-clamp-2 text-xs text-text-dim">{p.description}</p>
                <div className="mb-3 font-mono text-sm text-text">{p.price_label}</div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEdit(p)}
                    className="flex-1 rounded-full border border-border-hi py-1.5 text-xs font-semibold hover:border-gold hover:text-gold"
                  >
                    Ubah
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="flex-1 rounded-full border border-border-hi py-1.5 text-xs font-semibold hover:border-red-400 hover:text-red-300"
                  >
                    Hapus
                  </button>
                </div>
                {!p.is_active && (
                  <p className="mt-2 text-[10px] font-medium text-text-dimmer">NONAKTIF — tidak tampil di website</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowForm(false)}>
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border-hi bg-surface p-6"
          >
            <h3 className="mb-5 font-display text-lg font-semibold">
              {editingId ? "Ubah Produk" : "Tambah Produk"}
            </h3>

            <div className="space-y-4">
              <label className="block text-sm">
                <span className="mb-1.5 block text-text-dim">Kategori</span>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as Product["category"] })}
                  className="input"
                >
                  <option value="undangan">Undangan Digital</option>
                  <option value="sistem">Sistem Sederhana</option>
                  <option value="tugas">Tugas Sekolah &amp; Kuliah</option>
                </select>
              </label>

              <label className="block text-sm">
                <span className="mb-1.5 block text-text-dim">Nama Produk</span>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input"
                />
              </label>

              <label className="block text-sm">
                <span className="mb-1.5 block text-text-dim">Deskripsi</span>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input resize-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm">
                  <span className="mb-1.5 block text-text-dim">Harga (angka)</span>
                  <input
                    type="number"
                    value={form.price_from}
                    onChange={(e) => setForm({ ...form, price_from: Number(e.target.value) })}
                    className="input"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block text-text-dim">Label Harga</span>
                  <input
                    placeholder="Mulai Rp75.000"
                    value={form.price_label}
                    onChange={(e) => setForm({ ...form, price_label: e.target.value })}
                    className="input"
                  />
                </label>
              </div>

              <div>
                <span className="mb-1.5 block text-sm text-text-dim">Foto Produk (opsional)</span>
                <ImageUploader
                  currentUrl={form.image_url}
                  folder="products"
                  onUploaded={(url) => setForm({ ...form, image_url: url })}
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-text-dim">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                />
                Tampilkan di website
              </label>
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
