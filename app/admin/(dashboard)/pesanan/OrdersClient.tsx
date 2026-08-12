"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

type Order = {
  id: string;
  name: string;
  whatsapp: string;
  email: string;
  service_type: string;
  event_type: string | null;
  event_date: string | null;
  budget_range: string | null;
  details: string;
  status: string;
  created_at: string;
};

const statusOptions = ["baru", "diproses", "selesai", "batal"];

export default function OrdersClient() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("semua");

  async function load() {
    setLoading(true);
    const supabase = supabaseBrowser();
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    setOrders((data as Order[]) || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: string, status: string) {
    const supabase = supabaseBrowser();
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) {
      alert("Gagal mengubah status: " + error.message);
      return;
    }
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  }

  const filtered = filter === "semua" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {["semua", ...statusOptions].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
              filter === f ? "border-gold text-gold" : "border-border-hi text-text-dim hover:text-text"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-text-dim">Memuat...</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-text-dim">Tidak ada pesanan pada status ini.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => (
            <div key={o.id} className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{o.name}</p>
                  <p className="text-xs text-text-dim">
                    {o.service_type} · {new Date(o.created_at).toLocaleString("id-ID")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={o.status}
                    onChange={(e) => updateStatus(o.id, e.target.value)}
                    className="input !w-auto !py-1.5 text-xs capitalize"
                  >
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => setExpandedId(expandedId === o.id ? null : o.id)}
                    className="rounded-full border border-border-hi px-3 py-1.5 text-xs font-semibold"
                  >
                    {expandedId === o.id ? "Tutup" : "Detail"}
                  </button>
                </div>
              </div>

              {expandedId === o.id && (
                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
                  <p><span className="text-text-dimmer">WhatsApp:</span> {o.whatsapp}</p>
                  <p><span className="text-text-dimmer">Email:</span> {o.email}</p>
                  <p><span className="text-text-dimmer">Jenis Acara:</span> {o.event_type || "-"}</p>
                  <p><span className="text-text-dimmer">Tanggal Acara:</span> {o.event_date || "-"}</p>
                  <p><span className="text-text-dimmer">Budget:</span> {o.budget_range || "-"}</p>
                  <p className="sm:col-span-2">
                    <span className="text-text-dimmer">Detail:</span> {o.details}
                  </p>
                  <a
                    href={`https://wa.me/${o.whatsapp.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block w-fit rounded-full bg-gradient-to-br from-indigo to-[#5c4de0] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Chat via WhatsApp
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
