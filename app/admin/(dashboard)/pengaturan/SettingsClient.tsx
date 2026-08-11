"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";
import { fallbackSettings, type SiteSettings } from "@/lib/settings";

export default function SettingsClient() {
  const [form, setForm] = useState<SiteSettings>(fallbackSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    (async () => {
      const supabase = supabaseBrowser();
      const { data } = await supabase.from("settings").select("*").eq("id", "main").single();
      if (data) setForm(data as SiteSettings);
      setLoading(false);
    })();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const supabase = supabaseBrowser();
    const { error } = await supabase.from("settings").upsert({ id: "main", ...form });
    setSaving(false);
    setMessage(error ? `Gagal: ${error.message}` : "Tersimpan ✓ — perubahan langsung tampil di website.");
  }

  if (loading) return <p className="text-sm text-text-dim">Memuat...</p>;

  return (
    <form onSubmit={handleSave} className="max-w-lg space-y-4 rounded-2xl border border-border bg-surface p-6">
      <label className="block text-sm">
        <span className="mb-1.5 block text-text-dim">Nama Situs / Brand</span>
        <input
          value={form.site_name}
          onChange={(e) => setForm({ ...form, site_name: e.target.value })}
          className="input"
        />
      </label>

      <label className="block text-sm">
        <span className="mb-1.5 block text-text-dim">Nomor WhatsApp (format: 62xxxxxxxxxx)</span>
        <input
          value={form.whatsapp}
          onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
          placeholder="6281234567890"
          className="input"
        />
      </label>

      <label className="block text-sm">
        <span className="mb-1.5 block text-text-dim">Email</span>
        <input
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="input"
        />
      </label>

      <label className="block text-sm">
        <span className="mb-1.5 block text-text-dim">Alamat</span>
        <textarea
          rows={2}
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="input resize-none"
        />
      </label>

      <label className="block text-sm">
        <span className="mb-1.5 block text-text-dim">Instagram (opsional)</span>
        <input
          value={form.instagram || ""}
          onChange={(e) => setForm({ ...form, instagram: e.target.value })}
          placeholder="@onedigitalsolution"
          className="input"
        />
      </label>

      {message && (
        <p className={`text-xs ${message.startsWith("Gagal") ? "text-red-300" : "text-emerald-400"}`}>{message}</p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-gradient-to-br from-indigo to-[#5c4de0] px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {saving ? "Menyimpan..." : "Simpan Pengaturan"}
      </button>
    </form>
  );
}
