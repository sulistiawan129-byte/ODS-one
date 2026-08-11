"use client";

import { useEffect } from "react";

// Mengaktifkan animasi fade-in saat elemen ber-class "reveal" masuk ke layar.
// Dipasang sekali di root layout supaya berjalan di semua halaman.
export default function RevealObserver() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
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
    return () => io.disconnect();
  }, []);
  return null;
}
