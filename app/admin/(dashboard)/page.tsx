import Link from "next/link";
import { supabaseServer } from "@/lib/supabaseServer";

export default async function AdminDashboardPage() {
  const supabase = supabaseServer();

  const [{ count: totalOrders }, { count: newOrders }, { count: totalMessages }, { count: totalProducts }] =
    await Promise.all([
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "baru"),
      supabase.from("messages").select("*", { count: "exact", head: true }),
      supabase.from("products").select("*", { count: "exact", head: true }).eq("is_active", true),
    ]);

  const { data: recentOrders } = await supabase
    .from("orders")
    .select("id, name, service_type, status, created_at")
    .order("created_at", { ascending: false })
    .limit(5);

  const stats = [
    { label: "Pesanan Baru", value: newOrders ?? 0, href: "/admin/pesanan" },
    { label: "Total Pesanan", value: totalOrders ?? 0, href: "/admin/pesanan" },
    { label: "Pesan Kontak", value: totalMessages ?? 0, href: "/admin/pesan" },
    { label: "Produk Aktif", value: totalProducts ?? 0, href: "/admin/produk" },
  ];

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold">Dashboard</h1>
      <p className="mb-8 text-sm text-text-dim">Ringkasan aktivitas website Anda.</p>

      <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-border-hi"
          >
            <div className="font-mono text-3xl font-semibold text-text">{s.value}</div>
            <div className="mt-1 text-xs text-text-dimmer">{s.label}</div>
          </Link>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Pesanan Terbaru</h2>
          <Link href="/admin/pesanan" className="text-xs font-semibold text-gold hover:underline">
            Lihat semua →
          </Link>
        </div>
        {!recentOrders || recentOrders.length === 0 ? (
          <p className="text-sm text-text-dim">Belum ada pesanan masuk.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-text-dimmer">
                  <th className="pb-3 pr-4 font-medium">Nama</th>
                  <th className="pb-3 pr-4 font-medium">Layanan</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 font-medium">Tanggal</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-border/50 last:border-0">
                    <td className="py-3 pr-4">{o.name}</td>
                    <td className="py-3 pr-4 text-text-dim">{o.service_type}</td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="py-3 text-text-dim">
                      {new Date(o.created_at).toLocaleDateString("id-ID")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    baru: "bg-indigo/15 text-indigo",
    diproses: "bg-gold/15 text-gold",
    selesai: "bg-emerald-400/15 text-emerald-400",
    batal: "bg-red-400/15 text-red-300",
  };
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles[status] || "bg-white/10 text-text-dim"}`}>
      {status}
    </span>
  );
}
