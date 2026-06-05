import Link from "next/link";
import Stars from "@/components/Stars";
import Waveform from "@/components/Waveform";
import BtnPrimary from "@/components/BtnPrimary";
import BtnSecondary from "@/components/BtnSecondary";

export default function Home() {
  return (
    <div className="relative flex flex-col" style={{ minHeight: "calc(100vh - 64px)" }}>
      <Stars />

      {/* Hero — pulled up, starts right after navbar */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 pt-8">

        {/* Big 3D Logo */}
        <h1
          style={{
            fontSize: "clamp(72px, 10vw, 120px)",
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: "-0.02em",
            background: "linear-gradient(180deg,#ffffff 0%,#e8efff 20%,#c0d4ff 45%,#7ba4ff 70%,#4a7aff 85%,#2040cc 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            filter: [
              "drop-shadow(0 3px 0 rgba(255,255,255,0.4))",
              "drop-shadow(0 8px 0 rgba(20,50,160,0.6))",
              "drop-shadow(0 16px 36px rgba(60,100,255,0.5))",
              "drop-shadow(0 28px 64px rgba(20,40,180,0.3))",
            ].join(" "),
          }}
        >
          A&amp;J songs
        </h1>

        <p style={{
          marginTop: "10px",
          marginBottom: "24px",
          fontSize: "11px",
          fontWeight: 400,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "rgba(255,255,255,0.55)",
        }}>
          turn your poems into music
        </p>

        <Waveform />

        <div className="flex gap-4">
          <Link href="/catalog"><BtnPrimary>Browse catalog</BtnPrimary></Link>
          <Link href="/create"><BtnSecondary>Create your song</BtnSecondary></Link>
        </div>
      </div>

      {/* Login card — closer to hero */}
      <div className="relative z-10 flex justify-center px-4 mt-10 pb-10">
        <LoginCard />
      </div>
    </div>
  );
}

function LoginCard() {
  return (
    <div
      className="w-full max-w-sm rounded-2xl p-8"
      style={{
        background: "rgba(255,255,255,0.08)",
        border: "1px solid rgba(255,255,255,0.22)",
        backdropFilter: "blur(24px)",
        boxShadow: "0 8px 40px rgba(0,0,0,0.22)",
      }}
    >
      <h2 className="mb-6 text-lg font-semibold text-white">Sign in to A&amp;J songs</h2>
      <div className="flex flex-col gap-3">
        <input
          type="email"
          placeholder="Email"
          className="w-full rounded-xl px-4 py-3 text-sm text-white outline-none"
          style={{
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.2)",
            boxShadow: "inset 0 2px 4px rgba(0,0,0,0.18)",
          }}
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full rounded-xl px-4 py-3 text-sm text-white outline-none"
          style={{
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.2)",
            boxShadow: "inset 0 2px 4px rgba(0,0,0,0.18)",
          }}
        />
        <Link href="/login" className="mt-1">
          <BtnPrimary className="w-full">Sign in</BtnPrimary>
        </Link>
      </div>
    </div>
  );
}
