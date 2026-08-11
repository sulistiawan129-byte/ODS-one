"use client";

import { useEffect, useRef, useState } from "react";

export default function Counter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const step = Math.max(1, Math.round(target / 40));
          let cur = 0;
          const tick = () => {
            cur += step;
            if (cur >= target) {
              setValue(target);
              return;
            }
            setValue(cur);
            requestAnimationFrame(tick);
          };
          tick();
          io.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target]);

  return (
    <span ref={ref} className="font-mono text-[34px] font-semibold text-text">
      {value}
      <span className="text-gold">{suffix}</span>
    </span>
  );
}
