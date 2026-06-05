import { type ButtonHTMLAttributes } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export default function BtnPrimary({ children, className = "", style, ...props }: Props) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center rounded-xl px-8 py-3.5 cursor-pointer select-none transition-transform duration-100 active:translate-y-1.5 hover:-translate-y-0.5 ${className}`}
      style={{
        background: "linear-gradient(135deg, #2a55e8 0%, #1a3fd4 60%, #102caa 100%)",
        boxShadow: "0 1px 0 rgba(255,255,255,0.3) inset, 0 8px 24px rgba(30,70,220,0.55), 0 2px 4px rgba(0,0,0,0.35), 0 10px 0 #0c1e80",
        border: "none",
        ...style,
      }}
    >
      <span className="text-btn-gradient text-base font-bold leading-none">{children}</span>
    </button>
  );
}
