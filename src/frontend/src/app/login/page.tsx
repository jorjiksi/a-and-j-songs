"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import BtnPrimary from "@/components/BtnPrimary";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/dev-login/", { email });
      router.push("/");
      router.refresh();
    } catch {
      setError("User not found. Create one in Django Admin first.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative z-10 flex min-h-[calc(100vh-60px)] items-center justify-center px-4">
      <div
        className="w-full max-w-sm rounded-2xl p-8"
        style={{
          background: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.22)",
          backdropFilter: "blur(24px)",
          boxShadow: "0 8px 40px rgba(0,0,0,0.22)",
        }}
      >
        <h1 className="mb-6 text-lg font-semibold text-white">Sign in to A&amp;J songs</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Email"
            className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-white/35 outline-none"
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.2)",
              boxShadow: "inset 0 2px 4px rgba(0,0,0,0.18)",
            }}
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-white/35 outline-none"
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.2)",
              boxShadow: "inset 0 2px 4px rgba(0,0,0,0.18)",
            }}
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <BtnPrimary type="submit" disabled={loading} className="mt-1 w-full">
            {loading ? "Signing in…" : "Sign in"}
          </BtnPrimary>
        </form>
        <p className="mt-5 text-xs text-white/35">
          Dev mode — password not checked.{" "}
          <a href="/admin/" className="underline hover:text-white/60">Create user in Admin</a>.
        </p>
      </div>
    </div>
  );
}
