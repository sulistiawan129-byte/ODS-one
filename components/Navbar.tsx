"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/", label: "Beranda" },
  { href: "/produk", label: "Produk" },
  { href: "/layanan", label: "Layanan" },
  { href: "/galeri", label: "Galeri" },
  { href: "/kontak", label: "Kontak" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed top-3 left-0 right-0 z-[150] flex justify-center px-4">
      <nav
        className={`flex w-full max-w-5xl items-center justify-between gap-6 rounded-full border px-4 py-2.5 backdrop-blur-xl transition-colors ${
          scrolled
            ? "border-border-hi bg-[#0f0f14]/85"
            : "border-border bg-[#15151d]/60"
        }`}
      >
        <Link href="/" className="flex items-center gap-2 font-display text-[15px] font-bold">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo to-[#4f3fe0] text-sm font-bold text-white shadow-[0_0_0_1px_rgba(255,255,255,.18),0_4px_14px_-4px_rgba(124,107,255,.7)]">
            1
          </span>
          ONE <span className="font-medium text-text-dim">DIGITAL SOLUTION</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors ${
                  active ? "bg-surface-hi text-text" : "text-text-dim hover:text-text"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        <Link
          href="/pemesanan"
          className="whitespace-nowrap rounded-full bg-text px-4 py-2 text-[13px] font-semibold text-bg transition-transform hover:-translate-y-0.5 hover:bg-gold"
        >
          Pesan Sekarang
        </Link>

        <button
          aria-label="Buka menu"
          className="p-1.5 md:hidden"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="my-[4.5px] block h-[1.6px] w-[19px] bg-text" />
          <span className="my-[4.5px] block h-[1.6px] w-[19px] bg-text" />
          <span className="my-[4.5px] block h-[1.6px] w-[19px] bg-text" />
        </button>

        {open && (
          <div className="absolute left-0 right-0 top-[calc(100%+12px)] flex flex-col gap-1 rounded-2xl border border-border-hi bg-[#0f0f14]/95 p-4 backdrop-blur-xl md:hidden">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-text-dim hover:bg-surface-hi hover:text-text"
              >
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
}
