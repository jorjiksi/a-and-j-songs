import { type ButtonHTMLAttributes } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export default function BtnSecondary({ children, className = "", style, ...props }: Props) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center rounded-xl px-8 py-3.5 cursor-pointer select-none transition-transform duration-100 active:translate-y-1.5 hover:-translate-y-0.5 backdrop-blur-sm ${className}`}
      style={{
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.28)",
        boxShadow: "0 1px 0 rgba(255,255,255,0.18) inset, 0 6px 16px rgba(0,0,0,0.22), 0 6px 0 rgba(0,0,0,0.28)",
        ...style,
      }}
    >
      <span className="text-btn-gradient text-base font-bold leading-none">{children}</span>
    </button>
  );
}
