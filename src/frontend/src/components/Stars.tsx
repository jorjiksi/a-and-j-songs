"use client";

import { useEffect, useRef } from "react";

export default function Stars() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.children.length > 0) return;
    for (let i = 0; i < 60; i++) {
      const s = document.createElement("div");
      const size = Math.random() * 2.5 + 0.5;
      s.style.position = "absolute";
      s.style.borderRadius = "50%";
      s.style.background = "white";
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.left = `${Math.random() * 100}%`;
      s.style.top = `${Math.random() * 70}%`;
      s.style.animation = `twinkle ${(Math.random() * 3 + 1.5).toFixed(1)}s ease-in-out ${(Math.random() * 3).toFixed(1)}s infinite alternate`;
      el.appendChild(s);
    }
  }, []);

  return <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden" />;
}
