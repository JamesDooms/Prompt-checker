"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ScoreResult } from "@/types/scoring";
import { ScoreDisplay } from "@/components/scorer/ScoreDisplay";
import { EmailCapture } from "@/components/scorer/EmailCapture";

interface SharedData {
  id: string;
  prompt: string;
  result: ScoreResult;
  createdAt: string;
}

const MODEL_LABELS: Record<string, string> = {
  "gpt-4o": "GPT-4o",
  "claude-sonnet": "Claude Sonnet",
  "claude-opus": "Claude Opus",
  "gemini-2.5-pro": "Gemini 2.5 Pro",
};

export default function SharedScorePage() {
  const params = useParams();
  const [data, setData] = useState<SharedData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function fetchScore() {
      try {
        const res = await fetch(`/api/score/${params.id}`);
        if (!res.ok) {
          setNotFound(true);
          return;
        }
        const json = await res.json();
        setData(json);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }
    fetchScore();
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading score...</div>
      </div>
    );
  }

  if (notFound || !data) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="border-b border-gray-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-2">
            <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">P</span>
            </div>
            <span className="font-semibold text-gray-900">Prompt Warriors</span>
          </div>
        </header>
        <main className="max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Score not found</h1>
          <p className="text-sm text-gray-500 mb-6">
            This score link may have expired or doesn&apos;t exist.
          </p>
          <a
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
          >
            Score your own prompt
          </a>
        </main>
      </div>
    );
  }

  const timeAgo = getTimeAgo(data.createdAt);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">P</span>
            </div>
            <span className="font-semibold text-gray-900">Prompt Warriors</span>
          </a>
          <a
            href="/"
            className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            Score your own prompt &rarr;
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Shared badge */}
        <div className="mb-6 flex items-center gap-3">
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            Shared result
          </span>
          <span className="text-xs text-gray-400">
            {timeAgo} &middot; {MODEL_LABELS[data.result.model_context] ?? data.result.model_context}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Prompt */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">
              System prompt under review
            </label>
            <pre className="text-sm text-gray-700 bg-gray-50 rounded-lg p-4 font-mono leading-relaxed whitespace-pre-wrap max-h-[500px] overflow-y-auto">
              {data.prompt}
            </pre>
          </div>

          {/* Right: Scores */}
          <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <ScoreDisplay result={data.result} />
            </div>

            {/* Email capture CTA */}
            <EmailCapture scoreId={data.id} context="shared" />
          </div>
        </div>
      </main>
    </div>
  );
}

function getTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
