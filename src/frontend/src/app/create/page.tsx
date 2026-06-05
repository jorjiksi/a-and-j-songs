import Link from "next/link";
import Stars from "@/components/Stars";
import BtnPrimary from "@/components/BtnPrimary";
import BtnSecondary from "@/components/BtnSecondary";

export default function CreatePage() {
  return (
    <div className="relative min-h-screen">
      <Stars />
      <div className="relative z-10 mx-auto max-w-3xl px-6 py-12">
        <h1
          className="text-4xl font-black mb-2"
          style={{
            background: "linear-gradient(180deg,#ffffff 0%,#c0d4ff 50%,#7ba4ff 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            filter: "drop-shadow(0 4px 12px rgba(60,100,255,0.4))",
          }}
        >
          Create your song
        </h1>
        <p className="mb-10 text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
          Choose how you want to create your song
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Tariff 1 */}
          <Link href="/create/upload">
            <div
              className="flex flex-col gap-4 rounded-2xl p-7 cursor-pointer transition-transform hover:-translate-y-1"
              style={{
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.15)",
                backdropFilter: "blur(16px)",
                boxShadow: "0 4px 24px rgba(0,0,0,0.2)",
              }}
            >
              <span className="text-4xl">✍️</span>
              <div>
                <h2 className="text-lg font-bold text-white mb-1">My Lyrics</h2>
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
                  Paste your own poem or lyrics — we turn them into 2 song variants
                </p>
              </div>
              <div className="mt-auto">
                <span
                  className="text-xs font-semibold px-3 py-1 rounded-full"
                  style={{
                    background: "rgba(42,85,232,0.2)",
                    border: "1px solid rgba(42,85,232,0.4)",
                    color: "rgba(150,180,255,1)",
                  }}
                >
                  from $3 · ~15 min
                </span>
              </div>
            </div>
          </Link>

          {/* Tariff 2 */}
          <Link href="/create/ai">
            <div
              className="flex flex-col gap-4 rounded-2xl p-7 cursor-pointer transition-transform hover:-translate-y-1"
              style={{
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.15)",
                backdropFilter: "blur(16px)",
                boxShadow: "0 4px 24px rgba(0,0,0,0.2)",
              }}
            >
              <span className="text-4xl">🤖</span>
              <div>
                <h2 className="text-lg font-bold text-white mb-1">AI Poet</h2>
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
                  Answer a few questions — AI writes the poem and creates your song
                </p>
              </div>
              <div className="mt-auto">
                <span
                  className="text-xs font-semibold px-3 py-1 rounded-full"
                  style={{
                    background: "rgba(42,85,232,0.2)",
                    border: "1px solid rgba(42,85,232,0.4)",
                    color: "rgba(150,180,255,1)",
                  }}
                >
                  from $5 · ~20 min
                </span>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
