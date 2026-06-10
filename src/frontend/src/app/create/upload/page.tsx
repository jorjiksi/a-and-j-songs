"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import Stars from "@/components/Stars";
import BtnPrimary from "@/components/BtnPrimary";
import BtnSecondary from "@/components/BtnSecondary";
import ConfirmPayment from "@/components/ConfirmPayment";
import Link from "next/link";

export default function UploadPage() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  const [showConfirm, setShowConfirm] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (text.trim().length < 10) {
      setError("Please enter at least 10 characters.");
      return;
    }
    setError("");
    setShowConfirm(true);
  }

  async function handleConfirm() {
    setLoading(true);
    try {
      const data = await api.post<{ poem_id: string; job_id: string }>("/poems/upload/", { text });
      router.push(`/jobs/${data.job_id}`);
    } catch (err: any) {
      if (err.message?.includes("403")) {
        router.push("/login");
      } else {
        setError("Something went wrong. Please try again.");
        setShowConfirm(false);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen">
      <Stars />
      <div className="relative z-10 mx-auto max-w-2xl px-6 py-12">

        {/* Back link */}
        <Link
          href="/create"
          className="inline-flex items-center gap-2 text-sm mb-8 transition-opacity hover:opacity-70"
          style={{ color: "rgba(255,255,255,0.5)" }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back
        </Link>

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
          My Lyrics
        </h1>
        <p className="mb-8 text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
          Paste your poem or lyrics below. We'll generate 2 song variants in ~15 minutes.
        </p>

        {showConfirm && (
          <ConfirmPayment
            tariff={1}
            name="My Lyrics"
            price="$4.00"
            duration="~15 min"
            onConfirm={handleConfirm}
            onCancel={() => setShowConfirm(false)}
            loading={loading}
          />
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" style={{ display: showConfirm ? "none" : "flex" }}>
          <div className="relative">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your lyrics here..."
              rows={12}
              className="w-full rounded-2xl px-5 py-4 text-sm text-white outline-none resize-none"
              style={{
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.15)",
                backdropFilter: "blur(16px)",
                boxShadow: "inset 0 2px 8px rgba(0,0,0,0.2)",
                lineHeight: "1.7",
              }}
            />
            <span
              className="absolute bottom-3 right-4 text-xs"
              style={{ color: "rgba(255,255,255,0.3)" }}
            >
              {wordCount} words
            </span>
          </div>

          {error && (
            <p className="text-sm" style={{ color: "rgba(255,100,100,1)" }}>{error}</p>
          )}

          <div className="flex gap-3">
            <BtnPrimary type="submit" disabled={loading || text.trim().length < 10}>
              {loading ? "Submitting…" : "Generate songs →"}
            </BtnPrimary>
            <Link href="/create">
              <BtnSecondary type="button">Cancel</BtnSecondary>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
