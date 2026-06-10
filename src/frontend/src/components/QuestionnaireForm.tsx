"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import BtnPrimary from "./BtnPrimary";
import ConfirmPayment from "./ConfirmPayment";
import BtnSecondary from "./BtnSecondary";
import Link from "next/link";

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

interface Props {
  template: Template;
  onBack: () => void;
}

const inputStyle = {
  background: "rgba(255,255,255,0.07)",
  border: "1px solid rgba(255,255,255,0.15)",
  boxShadow: "inset 0 2px 8px rgba(0,0,0,0.2)",
};

export default function QuestionnaireForm({ template, onBack }: Props) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();

  function setAnswer(key: string, value: string) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  const allAnswered = template.questions.every((q) => answers[q.key]?.trim());

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!allAnswered) return;
    setError("");
    setShowConfirm(true);
  }

  async function handleConfirm() {
    setLoading(true);
    try {
      const data = await api.post<{ questionnaire_id: string; job_id: string }>(
        "/questionnaires/",
        { template: template.id, answers }
      );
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

  if (showConfirm) {
    return (
      <ConfirmPayment
        tariff={2}
        name="AI Poet"
        price="$6.00"
        duration="~20 min"
        onConfirm={handleConfirm}
        onCancel={() => setShowConfirm(false)}
        loading={loading}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Template header */}
      <div
        className="rounded-2xl px-5 py-4 flex items-center gap-3"
        style={{
          background: "rgba(42,85,232,0.15)",
          border: "1px solid rgba(42,85,232,0.3)",
        }}
      >
        <span className="text-2xl">{occasionEmoji(template.occasion)}</span>
        <div>
          <p className="text-white font-semibold text-sm">{template.title}</p>
          <p className="text-xs capitalize" style={{ color: "rgba(150,180,255,0.8)" }}>
            {template.occasion}
          </p>
        </div>
      </div>

      {/* Questions */}
      <div className="flex flex-col gap-5">
        {template.questions.map((q, i) => (
          <div key={q.key} className="flex flex-col gap-2">
            <label className="text-sm font-medium text-white">
              {i + 1}. {q.label}
            </label>
            {q.multiline ? (
              <textarea
                rows={4}
                value={answers[q.key] ?? ""}
                onChange={(e) => setAnswer(q.key, e.target.value)}
                placeholder={q.placeholder ?? "Your answer…"}
                className="w-full rounded-xl px-4 py-3 text-sm text-white outline-none resize-none"
                style={inputStyle}
              />
            ) : (
              <input
                type="text"
                value={answers[q.key] ?? ""}
                onChange={(e) => setAnswer(q.key, e.target.value)}
                placeholder={q.placeholder ?? "Your answer…"}
                className="w-full rounded-xl px-4 py-3 text-sm text-white outline-none"
                style={inputStyle}
              />
            )}
          </div>
        ))}
      </div>

      {error && (
        <p className="text-sm" style={{ color: "rgba(255,100,100,1)" }}>{error}</p>
      )}

      <div className="flex gap-3">
        <BtnPrimary type="submit" disabled={loading || !allAnswered}>
          {loading ? "Submitting…" : "Generate songs →"}
        </BtnPrimary>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center rounded-xl px-6 py-3 transition-transform hover:-translate-y-0.5 backdrop-blur-sm"
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.2)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.2), 0 4px 0 rgba(0,0,0,0.25)",
          }}
        >
          <span className="text-btn-gradient text-base font-bold">Back</span>
        </button>
      </div>
    </form>
  );
}

function occasionEmoji(occasion: string): string {
  const map: Record<string, string> = {
    gift: "🎁",
    apology: "🙏",
    confession: "💌",
    other: "✨",
  };
  return map[occasion] ?? "🎵";
}
