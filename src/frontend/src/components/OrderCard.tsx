"use client";

import Link from "next/link";
import AudioPlayer from "./AudioPlayer";

interface Song {
  id: string;
  variant_number: number;
  status: string;
  download_url: string | null;
}

interface Order {
  id: string;
  tariff: number;
  status: string;
  created_at: string;
  purchase: { amount_usd: string; paid_at: string } | null;
  songs: Song[];
}

const TARIFF_AUTHOR: Record<number, string> = {
  0: "Lyrics author: catalog",
  1: "Lyrics author: user",
  2: "Lyrics author: AI",
  3: "Lyrics author: custom poet",
  4: "Lyrics author: custom poet",
};

const TARIFF_EMOJI: Record<number, string> = {
  0: "🎵",
  1: "✍️",
  2: "🤖",
  3: "🖋️",
  4: "🖋️",
};

const STATUS_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  pending:   { bg: "rgba(255,200,50,0.15)",  color: "rgba(255,220,120,1)", label: "Pending" },
  paid:      { bg: "rgba(74,210,149,0.15)",  color: "rgba(74,210,149,1)",  label: "Song creation — paid" },
  cancelled: { bg: "rgba(255,80,80,0.15)",   color: "rgba(255,120,120,1)", label: "Cancelled" },
};

export default function OrderCard({ order }: { order: Order }) {
  const doneSongs = order.songs.filter((s) => s.status === "done");
  const processingSongs = order.songs.filter((s) => s.status !== "done" && s.status !== "failed");
  const statusStyle = STATUS_STYLE[order.status] ?? STATUS_STYLE.pending;
  const date = new Date(order.created_at).toLocaleString("en-GB", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  return (
    <div
      className="rounded-2xl p-6 flex flex-col gap-4"
      style={{
        background: "rgba(255,255,255,0.07)",
        border: "1px solid rgba(255,255,255,0.15)",
        backdropFilter: "blur(16px)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.2)",
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center w-10 h-10 rounded-xl text-xl flex-shrink-0"
            style={{
              background: "linear-gradient(135deg, rgba(42,85,232,0.4), rgba(10,28,140,0.4))",
              border: "1px solid rgba(100,140,255,0.2)",
            }}
          >
            {TARIFF_EMOJI[order.tariff] ?? "🎵"}
          </div>
          <div>
            <p className="text-white font-semibold text-sm">
              {TARIFF_AUTHOR[order.tariff] ?? `Tariff ${order.tariff}`}
            </p>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>{date}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {order.purchase && (
            <span className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.6)" }}>
              ${order.purchase.amount_usd}
            </span>
          )}
          <span
            className="text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{ background: statusStyle.bg, color: statusStyle.color }}
          >
            {statusStyle.label}
          </span>
        </div>
      </div>

      {/* Done songs */}
      {doneSongs.length > 0 && (
        <div className="flex flex-col gap-3">
          {doneSongs.map((song) => (
            <div
              key={song.id}
              className="rounded-xl px-4 py-3 flex flex-col gap-2"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-white text-sm font-medium">
                  Variant {song.variant_number}
                </span>
                {song.download_url && (
                  <a
                    href={song.download_url}
                    download
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-transform hover:-translate-y-0.5"
                    style={{
                      background: "linear-gradient(135deg, #2a55e8, #102caa)",
                      boxShadow: "0 1px 0 rgba(255,255,255,0.2) inset, 0 3px 8px rgba(30,70,220,0.4), 0 3px 0 #0c1e80",
                    }}
                  >
                    <svg width="11" height="11" viewBox="0 0 13 13" fill="none">
                      <path d="M6.5 1v7M3.5 6l3 3 3-3M1.5 11h10" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className="text-btn-gradient text-xs font-bold">Download</span>
                  </a>
                )}
              </div>
              {song.download_url && <AudioPlayer url={song.download_url} />}
            </div>
          ))}
        </div>
      )}

      {/* Processing */}
      {processingSongs.length > 0 && (
        <div
          className="flex items-center justify-between rounded-xl px-4 py-3"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <div className="flex items-center gap-2" style={{ color: "rgba(255,255,255,0.45)" }}>
            <div className="w-4 h-4 rounded-full border border-white/20 border-t-white/60 animate-spin" />
            <span className="text-sm">Generating songs…</span>
          </div>
          <Link
            href={`/jobs/${order.id}`}
            className="text-xs underline"
            style={{ color: "rgba(150,180,255,0.8)" }}
          >
            Check status
          </Link>
        </div>
      )}

      {order.songs.length === 0 && (
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.3)" }}>No songs yet.</p>
      )}
    </div>
  );
}
