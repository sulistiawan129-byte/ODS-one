"use client";

import { useEffect } from "react";

// Efek "spotlight" mengikuti kursor pada elemen ber-class "spotlight-card".
export default function SpotlightCards() {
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
  }, []);
  return null;
}
