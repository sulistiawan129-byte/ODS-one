"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Efek "spotlight" mengikuti kursor pada elemen ber-class "spotlight-card".
// Sama seperti RevealObserver, ini perlu dipasang ulang setiap ganti
// halaman karena root layout tidak remount saat navigasi client-side.
export default function SpotlightCards() {
  const pathname = usePathname();

  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>(".spotlight-card");
    const handlers: { el: HTMLElement; fn: (e: MouseEvent) => void }[] = [];
    cards.forEach((card) => {
      const fn = (e: MouseEvent) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      };
      card.addEventListener("mousemove", fn);
      handlers.push({ el: card, fn });
    });
    return () => handlers.forEach(({ el, fn }) => el.removeEventListener("mousemove", fn));
  }, [pathname]);

  return null;
}
