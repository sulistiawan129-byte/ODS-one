"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";
import { fallbackServices, type ServiceItem } from "@/lib/servicesData";

export default function ServicesClient() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState<Record<string, string>>({});

  async function load() {
    setLoading(true);
    const supabase = supabaseBrowser();
    const { data } = await supabase
      .from("services")
      .select("id, tag, title, description, features, testimonial_quote, testimonial_author")
      .order("sort_order");
    if (data && data.length > 0) {
      setServices(data as ServiceItem[]);
    } else {
      setServices(fallbackServices);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function updateField(id: string, field: keyof ServiceItem, value: any) {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  }

  function updateFeature(id: string, index: number, value: string) {
    setServices((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const features = [...s.features];
        features[index] = value;
        return { ...s, features };
      })
    );
  }

  function addFeature(id: string) {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, features: [...s.features, ""] } : s)));
  }

  function removeFeature(id: string, index: number) {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, features: s.features.filter((_, i) => i !== index) } : s))
    );
  }

  async function handleSave(s: ServiceItem, sortOrder: number) {
    setSavingId(s.id);
    setMessage((m) => ({ ...m, [s.id]: "" }));
    const supabase = supabaseBrowser();
    const { error } = await supabase.from("services").upsert({
      id: s.id,
      tag: s.tag,
      title: s.title,
      description: s.description,
      features: s.features.filter((f) => f.trim() !== ""),
      testimonial_quote: s.testimonial_quote,
      testimonial_author: s.testimonial_author,
      sort_order: sortOrder,
    });
    setSavingId(null);
    setMessage((m) => ({ ...m, [s.id]: error ? `Gagal: ${error.message}` : "Tersimpan ✓" }));
  }

  if (loading) return <p className="text-sm text-text-dim">Memuat...</p>;

  return (
    <div className="space-y-6">
      {services.map((s, sortOrder) => (
        <div key={s.id} className="rounded-2xl border border-border bg-surface p-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="rounded-md bg-gold/10 px-2.5 py-1 font-mono text-[11px] text-gold">{s.tag}</span>
          </div>

          <div className="space-y-4">
            <label className="block text-sm">
              <span className="mb-1.5 block text-text-dim">Label Tag</span>
              <input value={s.tag} onChange={(e) => updateField(s.id, "tag", e.target.value)} className="input" />
            </label>

            <label className="block text-sm">
              <span className="mb-1.5 block text-text-dim">Judul</span>
              <input value={s.title} onChange={(e) => updateField(s.id, "title", e.target.value)} className="input" />
            </label>

            <label className="block text-sm">
              <span className="mb-1.5 block text-text-dim">Deskripsi</span>
              <textarea
                rows={3}
                value={s.description}
                onChange={(e) => updateField(s.id, "description", e.target.value)}
                className="input resize-none"
              />
            </label>

            <div>
              <span className="mb-1.5 block text-sm text-text-dim">Poin Fitur</span>
              <div className="space-y-2">
                {s.features.map((f, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={f}
                      onChange={(e) => updateFeature(s.id, i, e.target.value)}
                      className="input flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => removeFeature(s.id, i)}
                      className="rounded-lg border border-border-hi px-3 text-xs text-text-dim hover:border-red-400 hover:text-red-300"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => addFeature(s.id)}
                className="mt-2 text-xs font-semibold text-gold hover:underline"
              >
                + Tambah poin fitur
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1.5 block text-text-dim">Kutipan Testimoni</span>
                <textarea
                  rows={2}
                  value={s.testimonial_quote}
                  onChange={(e) => updateField(s.id, "testimonial_quote", e.target.value)}
                  className="input resize-none"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-text-dim">Nama Pemberi Testimoni</span>
                <input
                  value={s.testimonial_author}
                  onChange={(e) => updateField(s.id, "testimonial_author", e.target.value)}
                  className="input"
                />
              </label>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-4">
            <button
              onClick={() => handleSave(s, sortOrder)}
              disabled={savingId === s.id}
              className="rounded-full bg-gradient-to-br from-indigo to-[#5c4de0] px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {savingId === s.id ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
            {message[s.id] && (
              <span className={`text-xs ${message[s.id].startsWith("Gagal") ? "text-red-300" : "text-emerald-400"}`}>
                {message[s.id]}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
