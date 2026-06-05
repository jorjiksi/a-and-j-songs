"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { getMe } from "@/lib/auth";
import CatalogCard from "@/components/CatalogCard";
import Stars from "@/components/Stars";

interface CatalogSong {
  id: string;
  title: string;
  description: string | null;
  preview_url: string | null;
  price_usd: string;
}

export default function CatalogPage() {
  const [songs, setSongs] = useState<CatalogSong[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<CatalogSong[]>("/catalog/"),
      getMe(),
    ]).then(([songsData, user]) => {
      setSongs(songsData);
      setIsLoggedIn(!!user);
      setLoading(false);
    });
  }, []);

  return (
    <div className="relative min-h-screen">
      <Stars />

      <div className="relative z-10 mx-auto max-w-5xl px-6 py-12">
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
          Catalog
        </h1>
        <p className="mb-10 text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
          Ready-made songs — buy instantly for $1
        </p>

        {loading ? (
          <div className="flex justify-center py-24">
            <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white/80 animate-spin" />
          </div>
        ) : songs.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-24 rounded-2xl"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <span className="text-5xl mb-4">🎵</span>
            <p className="text-white/50 text-sm">No songs yet. Add some via Django Admin.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {songs.map((song) => (
              <CatalogCard key={song.id} song={song} isLoggedIn={isLoggedIn} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
