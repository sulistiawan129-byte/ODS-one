"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Mengaktifkan animasi fade-in saat elemen ber-class "reveal" masuk ke layar.
// Dipasang sekali di root layout, tapi di-scan ULANG setiap kali pathname
// berubah — karena layout tidak remount saat pindah halaman lewat <Link>
// (client-side navigation di Next.js App Router), jadi elemen "reveal" di
// halaman baru perlu di-observe ulang setiap kali route berganti.
export default function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".reveal:not(.in)");
    if (els.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));

    // Jaring pengaman: kalau karena sebab apapun (koneksi lambat, elemen
    // sudah di luar viewport saat observer dipasang, dll) animasi belum
    // sempat jalan, paksa tampilkan semua supaya halaman tidak pernah
    // terlihat kosong.
    const safety = window.setTimeout(() => {
      els.forEach((el) => el.classList.add("in"));
    }, 1200);

    return () => {
      io.disconnect();
      window.clearTimeout(safety);
    };
  }, [pathname]);

  return null;
}
