"use client";

import { useRef, useState } from "react";

interface Props {
  url: string;
}

export default function AudioPlayer({ url }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  function toggle() {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.pause();
    } else {
      a.play();
    }
    setPlaying(!playing);
  }

  function onTimeUpdate() {
    const a = audioRef.current;
    if (!a || !a.duration) return;
    setProgress((a.currentTime / a.duration) * 100);
  }

  function onEnded() {
    setPlaying(false);
    setProgress(0);
  }

  function seek(e: React.MouseEvent<HTMLDivElement>) {
    const a = audioRef.current;
    if (!a || !a.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    a.currentTime = pct * a.duration;
  }

  return (
    <div className="flex items-center gap-3 mt-3">
      <audio
        ref={audioRef}
        src={url}
        onTimeUpdate={onTimeUpdate}
        onEnded={onEnded}
        preload="none"
      />

      {/* Play / Pause button */}
      <button
        onClick={toggle}
        className="flex-shrink-0 flex items-center justify-center w-9 h-9 rounded-full transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
        style={{
          background: "linear-gradient(135deg, #2a55e8 0%, #102caa 100%)",
          boxShadow: "0 4px 12px rgba(30,70,220,0.5), 0 3px 0 #0c1e80",
          border: "none",
        }}
      >
        {playing ? (
          /* Pause icon */
          <svg width="12" height="14" viewBox="0 0 12 14" fill="white">
            <rect x="1" y="1" width="3" height="12" rx="1.5" />
            <rect x="8" y="1" width="3" height="12" rx="1.5" />
          </svg>
        ) : (
          /* Play icon */
          <svg width="12" height="14" viewBox="0 0 12 14" fill="white">
            <path d="M2 1.5L11 7L2 12.5V1.5Z" />
          </svg>
        )}
      </button>

      {/* Progress bar */}
      <div
        className="flex-1 h-1.5 rounded-full cursor-pointer"
        style={{ background: "rgba(255,255,255,0.15)" }}
        onClick={seek}
      >
        <div
          className="h-full rounded-full transition-all"
          style={{
            width: `${progress}%`,
            background: "linear-gradient(90deg, #4a7aff, #7ba4ff)",
          }}
        />
      </div>
    </div>
  );
}
