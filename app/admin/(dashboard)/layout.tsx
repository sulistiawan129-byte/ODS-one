import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import { supabaseServer } from "@/lib/supabaseServer";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: "▤" },
  { href: "/admin/undangan", label: "Undangan Digital", icon: "✦" },
  { href: "/admin/produk", label: "Produk", icon: "◆" },
  { href: "/admin/layanan", label: "Layanan", icon: "☰" },
  { href: "/admin/galeri", label: "Galeri", icon: "▦" },
  { href: "/admin/pesanan", label: "Pesanan", icon: "✉" },
  { href: "/admin/pesan", label: "Pesan Kontak", icon: "◈" },
  { href: "/admin/pengaturan", label: "Pengaturan", icon: "⚙" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen bg-bg text-text">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 flex-shrink-0 flex-col border-r border-border bg-surface p-5 md:flex">
          <Link href="/admin" className="mb-8 flex items-center gap-2 font-display text-[15px] font-bold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo to-[#4f3fe0] text-sm font-bold text-white">
              1
            </span>
            ONE <span className="font-medium text-text-dim">ADMIN</span>
          </Link>

          <nav className="flex-1 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-text-dim transition-colors hover:bg-surface-hi hover:text-text"
              >
                <span className="w-4 text-center text-text-dimmer">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-6 border-t border-border pt-4">
            <p className="mb-3 truncate text-xs text-text-dimmer">{user?.email}</p>
            <LogoutButton />
          </div>
        </aside>

        <main className="flex-1 overflow-x-hidden">
          <div className="flex items-center justify-between border-b border-border bg-surface px-5 py-4 md:hidden">
            <span className="font-display text-sm font-bold">ONE ADMIN</span>
            <LogoutButton />
          </div>
          <div className="p-6 md:p-10">{children}</div>
        </main>
      </div>
    </div>
  );
}
