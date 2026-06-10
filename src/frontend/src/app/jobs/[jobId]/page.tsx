"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import Stars from "@/components/Stars";
import SongCard from "@/components/SongCard";
import BtnPrimary from "@/components/BtnPrimary";

interface Song {
  id: string;
  variant_number: number;
  status: string;
  download_url: string | null;
}

interface Job {
  id: string;
  type: string;
  status: string;
  payload: Record<string, string>;
  songs: Song[];
  poem_text: string | null;
  is_local_model: boolean;
}

const JOB_DURATION: Record<string, number> = {
  generate_song: 15 * 60,
  generate_poem: 5 * 60,
};

function formatTime(seconds: number): string {
  if (seconds <= 0) return "almost done…";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m > 0) return `~${m} min ${s.toString().padStart(2, "0")} sec`;
  return `${s} sec`;
}

export default function JobPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);

  // Poem approval state
  const [poemText, setPoemText] = useState("");
  const [approving, setApproving] = useState(false);
  const [isLocalModel, setIsLocalModel] = useState(false);

  const startTimeRef = useRef<number>(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const totalDuration = job ? (JOB_DURATION[job.type] ?? 15 * 60) : 15 * 60;
  const remaining = Math.max(0, totalDuration - elapsed);
  const progress = Math.min(100, (elapsed / totalDuration) * 100);

  useEffect(() => {
    if (done || failed) return;
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [done, failed]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      try {
        const j = await api.get<Job>(`/jobs/${jobId}/`);
        setJob(j);

        if (j.status === "done") {
          setDone(true);
          if (j.poem_text) setPoemText(j.poem_text);
          if (j.is_local_model) setIsLocalModel(true);
          return;
        }
        if (j.status === "failed") {
          setFailed(true);
          return;
        }
        timer = setTimeout(poll, 5000);
      } catch {
        timer = setTimeout(poll, 5000);
      }
    }

    poll();
    return () => clearTimeout(timer);
  }, [jobId]);

  async function handleApprove() {
    if (!job?.payload?.poem_id) return;
    setApproving(true);
    try {
      const data = await api.post<{ poem_id: string; job_id: string }>(
        `/poems/${job.payload.poem_id}/approve/`,
        { text: poemText }
      );
      router.push(`/jobs/${data.job_id}`);
    } catch {
      alert("Something went wrong. Please try again.");
      setApproving(false);
    }
  }

  const isPoemJob = job?.type === "generate_poem";
  const isSongJob = job?.type === "generate_song";
  const songs = job?.songs ?? [];

  // Title logic
  const title = failed
    ? "Something went wrong"
    : done && isPoemJob
    ? "Your poem is ready! ✍️"
    : done && isSongJob
    ? "Your songs are ready! 🎉"
    : isPoemJob
    ? "Writing your poem…"
    : "Generating your songs…";

  const subtitle = failed
    ? "Generation failed. Please try again."
    : done && isPoemJob
    ? "Read your poem below. You can edit it before generating the song."
    : done && isSongJob
    ? "Download your songs below."
    : isPoemJob
    ? "AI is writing your poem. This takes about 1–2 minutes."
    : "You can leave this page — songs will be in My orders when ready.";

  return (
    <div className="relative min-h-screen">
      <Stars />
      <div className="relative z-10 mx-auto max-w-2xl px-6 py-12">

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
          {title}
        </h1>

        <p className="mb-8 text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
          {subtitle}
        </p>

        {/* Progress block — while waiting */}
        {!done && !failed && (
          <div
            className="rounded-2xl px-6 py-5 mb-8"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full border-2 border-white/20 border-t-white/70 animate-spin flex-shrink-0" />
                <span className="text-white text-sm font-medium capitalize">
                  {job?.status ?? "pending"}
                </span>
              </div>
              <span className="text-sm font-mono tabular-nums" style={{ color: "rgba(150,180,255,0.9)" }}>
                {formatTime(remaining)}
              </span>
            </div>
            <div
              className="w-full rounded-full overflow-hidden"
              style={{ height: "6px", background: "rgba(255,255,255,0.1)" }}
            >
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${progress}%`,
                  background: "linear-gradient(90deg, #2a55e8, #7ba4ff)",
                  boxShadow: "0 0 8px rgba(100,150,255,0.6)",
                }}
              />
            </div>
            <p className="mt-3 text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
              Checking status every 5 seconds
            </p>
          </div>
        )}

        {/* Poem approval block */}
        {done && isPoemJob && (
          <div className="flex flex-col gap-4 mb-8">
            <div className="relative">
              <textarea
                value={poemText}
                onChange={(e) => setPoemText(e.target.value)}
                rows={10}
                className="w-full rounded-2xl px-5 py-4 text-sm text-white outline-none resize-none"
                style={{
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  backdropFilter: "blur(16px)",
                  boxShadow: "inset 0 2px 8px rgba(0,0,0,0.2)",
                  lineHeight: "1.8",
                }}
              />
              <span
                className="absolute bottom-3 right-4 text-xs"
                style={{ color: "rgba(255,255,255,0.25)" }}
              >
                {poemText.trim().split(/\s+/).filter(Boolean).length} words
              </span>
            </div>

            <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
              Feel free to edit the poem above before generating your song.
            </p>

            <div className="flex gap-3">
              <BtnPrimary onClick={handleApprove} disabled={approving || !poemText.trim()}>
                {approving ? "Starting generation…" : "Looks good — generate song →"}
              </BtnPrimary>
              <Link href="/create">
                <button
                  className="inline-flex items-center justify-center rounded-xl px-6 py-3 transition-transform hover:-translate-y-0.5 backdrop-blur-sm"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.2), 0 4px 0 rgba(0,0,0,0.25)",
                  }}
                >
                  <span className="text-btn-gradient text-base font-bold">Start over</span>
                </button>
              </Link>
            </div>

            {/* Local model notice */}
            {isLocalModel && (
              <div
                className="rounded-2xl px-5 py-5 flex flex-col gap-4"
                style={{
                  background: "rgba(255,200,50,0.07)",
                  border: "1px solid rgba(255,200,50,0.2)",
                }}
              >
                <p className="text-sm" style={{ color: "rgba(255,220,120,0.9)" }}>
                  Our virtual poets are all busy, so this poem was written by our programmer-agent.
                  But we have other options for you:
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link href="/create/upload">
                    <button
                      className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 transition-transform hover:-translate-y-0.5"
                      style={{
                        background: "linear-gradient(135deg, #2a55e8 0%, #102caa 100%)",
                        boxShadow: "0 1px 0 rgba(255,255,255,0.2) inset, 0 4px 12px rgba(30,70,220,0.4), 0 4px 0 #0c1e80",
                        border: "none",
                      }}
                    >
                      <span className="text-2xl leading-none">✍️</span>
                      <span className="text-btn-gradient text-sm font-bold">Use my own lyrics</span>
                    </button>
                  </Link>
                  <Link href="/create">
                    <button
                      className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 transition-transform hover:-translate-y-0.5 backdrop-blur-sm"
                      style={{
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.2)",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.2), 0 4px 0 rgba(0,0,0,0.25)",
                      }}
                    >
                      <span className="text-2xl leading-none">🖋️</span>
                      <span className="text-btn-gradient text-sm font-bold">Order from a poet</span>
                    </button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Songs list */}
        {done && isSongJob && songs.length > 0 && (
          <div className="flex flex-col gap-3 mb-8">
            {songs.map((song) => (
              <SongCard key={song.id} song={song} isPaid={true} />
            ))}
          </div>
        )}

        {done && isSongJob && songs.length === 0 && (
          <div
            className="rounded-2xl px-6 py-5 mb-8 text-sm"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.5)",
            }}
          >
            Songs are being finalized. Check{" "}
            <Link href="/orders" className="underline text-white/70">My orders</Link>{" "}
            in a moment.
          </div>
        )}

        {/* Bottom actions */}
        {(failed || (done && isSongJob)) && (
          <div className="flex gap-3">
            <Link href="/orders">
              <button
                className="inline-flex items-center justify-center rounded-xl px-6 py-3 transition-transform hover:-translate-y-0.5"
                style={{
                  background: "linear-gradient(135deg, #2a55e8 0%, #102caa 100%)",
                  boxShadow: "0 1px 0 rgba(255,255,255,0.25) inset, 0 6px 20px rgba(30,70,220,0.5), 0 6px 0 #0c1e80",
                  border: "none",
                }}
              >
                <span className="text-btn-gradient text-sm font-bold">My orders</span>
              </button>
            </Link>
            <Link href="/create">
              <button
                className="inline-flex items-center justify-center rounded-xl px-6 py-3 transition-transform hover:-translate-y-0.5 backdrop-blur-sm"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.2), 0 4px 0 rgba(0,0,0,0.25)",
                }}
              >
                <span className="text-btn-gradient text-sm font-bold">Create another</span>
              </button>
            </Link>
          </div>
        )}

        {!done && !failed && isSongJob && (
          <Link href="/orders">
            <button
              className="inline-flex items-center justify-center rounded-xl px-6 py-3 transition-transform hover:-translate-y-0.5 backdrop-blur-sm"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.2)",
                boxShadow: "0 4px 12px rgba(0,0,0,0.2), 0 4px 0 rgba(0,0,0,0.25)",
              }}
            >
              <span className="text-btn-gradient text-sm font-bold">Go to My orders</span>
            </button>
          </Link>
        )}

      </div>
    </div>
  );
}
