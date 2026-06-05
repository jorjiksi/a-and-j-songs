"use client";

import { useEffect, useRef } from "react";

const HEIGHTS = [8, 14, 22, 32, 38, 44, 36, 28, 42, 46, 30, 20, 38, 44, 24, 16, 32, 46, 40, 26, 14, 22, 36, 42, 28];

export default function Waveform() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.children.length > 0) return;
    HEIGHTS.forEach((h, i) => {
      const b = document.createElement("div");
      b.className = "wave-bar";
      b.style.setProperty("--wave-h", `${h}px`);
      b.style.setProperty("--wave-d", `${(0.8 + (i * 0.07) % 1.2).toFixed(2)}s`);
      b.style.setProperty("--wave-delay", `${(i * 0.06).toFixed(2)}s`);
      b.style.height = "5px"; // initial height
      el.appendChild(b);
    });
  }, []);

  return <div ref={ref} className="flex items-end gap-[3px] mb-8" style={{ height: "44px" }} />;
}
