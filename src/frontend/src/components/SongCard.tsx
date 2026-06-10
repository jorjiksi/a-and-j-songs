import AudioPlayer from "./AudioPlayer";

interface Song {
  id: string;
  variant_number: number;
  status: string;
  download_url: string | null;
}

interface Props {
  song: Song;
  isPaid?: boolean;
}

export default function SongCard({ song, isPaid = true }: Props) {
  const canDownload = isPaid && song.status === "done" && song.download_url;

  return (
    <div
      className="flex flex-col rounded-2xl px-5 py-4 gap-3"
      style={{
        background: "rgba(255,255,255,0.07)",
        border: "1px solid rgba(255,255,255,0.15)",
        backdropFilter: "blur(16px)",
      }}
    >
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center w-10 h-10 rounded-xl text-xl flex-shrink-0"
            style={{
              background: "linear-gradient(135deg, rgba(42,85,232,0.4), rgba(10,28,140,0.4))",
              border: "1px solid rgba(100,140,255,0.2)",
            }}
          >
            🎵
          </div>
          <div>
            <p className="text-white font-semibold text-sm">Variant {song.variant_number}</p>
            <p className="text-xs capitalize" style={{ color: "rgba(255,255,255,0.4)" }}>
              {song.status}
            </p>
          </div>
        </div>

        {song.status === "done" ? (
          canDownload ? (
            <a
              href={song.download_url!}
              download
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2 transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
              style={{
                background: "linear-gradient(135deg, #2a55e8 0%, #102caa 100%)",
                boxShadow: "0 1px 0 rgba(255,255,255,0.2) inset, 0 4px 12px rgba(30,70,220,0.4), 0 3px 0 #0c1e80",
              }}
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M6.5 1v7M3.5 6l3 3 3-3M1.5 11h10" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="text-btn-gradient text-sm font-bold">Download</span>
            </a>
          ) : (
            <span
              className="text-xs px-3 py-1.5 rounded-xl"
              style={{
                background: "rgba(255,200,50,0.1)",
                border: "1px solid rgba(255,200,50,0.2)",
                color: "rgba(255,220,120,0.8)",
              }}
            >
              Pay to download
            </span>
          )
        ) : song.status === "failed" ? (
          <span className="text-sm" style={{ color: "rgba(255,100,100,0.8)" }}>Failed</span>
        ) : (
          <div className="flex items-center gap-2" style={{ color: "rgba(255,255,255,0.4)" }}>
            <div className="w-4 h-4 rounded-full border border-white/20 border-t-white/60 animate-spin" />
            <span className="text-xs">Generating…</span>
          </div>
        )}
      </div>

      {/* Audio player — always available for listening */}
      {song.status === "done" && song.download_url && (
        <AudioPlayer url={song.download_url} />
      )}
    </div>
  );
}
