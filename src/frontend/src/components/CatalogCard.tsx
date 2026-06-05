"use client";

import { useRouter } from "next/navigation";
import AudioPlayer from "./AudioPlayer";
import { api } from "@/lib/api";
import { useState } from "react";

interface CatalogSong {
  id: string;
  title: string;
  description: string | null;
  preview_url: string | null;
  price_usd: string | null;
  is_free: boolean;
}

interface Props {
  song: CatalogSong;
  isLoggedIn: boolean;
}

export default function CatalogCard({ song, isLoggedIn }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleBuy() {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    setLoading(true);
    try {
      const order = await api.post<{ id: string }>("/orders/create/", { tariff: 0 });
      await api.post(`/orders/${order.id}/pay/`, {});
      router.push("/orders");
    } catch {
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleDownload() {
    if (song.preview_url) {
      window.open(song.preview_url, "_blank");
    }
  }

  return (
    <div
      className="flex flex-col rounded-2xl p-6 transition-transform hover:-translate-y-1"
      style={{
        background: "rgba(255,255,255,0.07)",
        border: "1px solid rgba(255,255,255,0.15)",
        backdropFilter: "blur(16px)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.2)",
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="flex items-center justify-center w-12 h-12 rounded-xl text-2xl"
          style={{
            background: "linear-gradient(135deg, rgba(42,85,232,0.4), rgba(10,28,140,0.4))",
            border: "1px solid rgba(100,140,255,0.2)",
          }}
        >
          🎵
        </div>
        {song.is_free && (
          <span
            className="text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{
              background: "rgba(74,210,149,0.2)",
              border: "1px solid rgba(74,210,149,0.4)",
              color: "rgba(74,210,149,1)",
            }}
          >
            Free
          </span>
        )}
      </div>

      <h3 className="text-base font-semibold text-white mb-1">{song.title}</h3>

      {song.description && (
        <p className="text-sm mb-2" style={{ color: "rgba(255,255,255,0.5)" }}>
          {song.description}
        </p>
      )}

      {song.preview_url && <AudioPlayer url={song.preview_url} />}

      <div
        className="flex items-center justify-between mt-4 pt-4"
        style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}
      >
        <span className="text-white font-bold text-lg">
          {song.is_free ? "Free" : `$${song.price_usd}`}
        </span>

        {song.is_free ? (
          <button
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2 transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
            style={{
              background: "linear-gradient(135deg, #1a9e6e 0%, #0f6b4a 100%)",
              boxShadow: "0 1px 0 rgba(255,255,255,0.2) inset, 0 4px 12px rgba(15,107,74,0.4), 0 4px 0 #084d34",
              border: "none",
            }}
          >
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <path d="M6.5 1v7M3.5 6l3 3 3-3M1.5 11h10" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="text-white text-sm font-bold">Download</span>
          </button>
        ) : (
          <button
            onClick={handleBuy}
            disabled={loading}
            className="inline-flex items-center justify-center rounded-xl px-5 py-2 transition-transform hover:-translate-y-0.5 active:translate-y-0.5 disabled:opacity-50"
            style={{
              background: "linear-gradient(135deg, #2a55e8 0%, #102caa 100%)",
              boxShadow: "0 1px 0 rgba(255,255,255,0.25) inset, 0 4px 12px rgba(30,70,220,0.45), 0 4px 0 #0c1e80",
              border: "none",
            }}
          >
            <span className="text-btn-gradient text-sm font-bold">
              {loading ? "Buying…" : `Buy for $${song.price_usd}`}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
