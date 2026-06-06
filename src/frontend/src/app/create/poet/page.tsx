import Link from "next/link";
import Stars from "@/components/Stars";
import BtnPrimary from "@/components/BtnPrimary";
import BtnSecondary from "@/components/BtnSecondary";

export default function PoetPage() {
  return (
    <div className="relative min-h-screen">
      <Stars />
      <div className="relative z-10 mx-auto max-w-xl px-6 py-12 text-center">

        <div className="text-6xl mb-6">🖋️</div>

        <h1
          className="text-4xl font-black mb-4"
          style={{
            background: "linear-gradient(180deg,#ffffff 0%,#c0d4ff 50%,#7ba4ff 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            filter: "drop-shadow(0 4px 12px rgba(60,100,255,0.4))",
          }}
        >
          Order from a Live Poet
        </h1>

        <p className="text-sm mb-3" style={{ color: "rgba(255,255,255,0.5)" }}>
          This option is coming soon.
        </p>
        <p className="text-sm mb-10" style={{ color: "rgba(255,255,255,0.4)" }}>
          A real human poet will write personal lyrics just for you — deeper and more meaningful
          than AI. In the meantime, you can use one of these options:
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/create/ai">
            <BtnPrimary>Try AI Poet</BtnPrimary>
          </Link>
          <Link href="/create/upload">
            <BtnSecondary>Upload my lyrics</BtnSecondary>
          </Link>
        </div>
      </div>
    </div>
  );
}
