"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import Stars from "@/components/Stars";
import QuestionnaireForm from "@/components/QuestionnaireForm";

interface Question {
  key: string;
  label: string;
  placeholder?: string;
  multiline?: boolean;
}

interface Template {
  id: string;
  occasion: string;
  title: string;
  questions: Question[];
}

const OCCASION_EMOJI: Record<string, string> = {
  gift: "🎁",
  apology: "🙏",
  confession: "💌",
  other: "✨",
};

const OCCASION_DESC: Record<string, string> = {
  gift: "A song as a personal gift",
  apology: "Say sorry in the most heartfelt way",
  confession: "Tell someone how you feel",
  other: "Any other occasion",
};

export default function AiPoetPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selected, setSelected] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<Template[]>("/templates/").then((data) => {
      setTemplates(data);
      setLoading(false);
    });
  }, []);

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
          AI Poet
        </h1>
        <p className="mb-8 text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
          {selected
            ? "Answer a few questions and AI will write the perfect poem for your song."
            : "Choose an occasion and we'll craft the right poem for it."}
        </p>

        {loading ? (
          <div className="flex justify-center py-24">
            <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white/80 animate-spin" />
          </div>
        ) : templates.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 rounded-2xl text-center"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <span className="text-4xl mb-4">🎵</span>
            <p className="text-white/50 text-sm mb-1">No templates yet.</p>
            <p className="text-white/30 text-xs">
              Add questionnaire templates via{" "}
              <a href="/admin/poems/template/add/" className="underline">Django Admin</a>.
            </p>
          </div>
        ) : selected ? (
          <QuestionnaireForm
            template={selected}
            onBack={() => setSelected(null)}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelected(t)}
                className="flex flex-col gap-3 rounded-2xl p-6 text-left transition-transform hover:-translate-y-1 cursor-pointer"
                style={{
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  backdropFilter: "blur(16px)",
                  boxShadow: "0 4px 24px rgba(0,0,0,0.2)",
                }}
              >
                <span className="text-3xl">{OCCASION_EMOJI[t.occasion] ?? "🎵"}</span>
                <div>
                  <h3 className="text-base font-semibold text-white mb-1">{t.title}</h3>
                  <p className="text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>
                    {OCCASION_DESC[t.occasion] ?? t.occasion}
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
                    {t.questions.length} questions · ~20 min
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
