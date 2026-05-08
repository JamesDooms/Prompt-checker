"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { ScoreBadge } from "@/components/scorer/ScoreBadge";
import { EmailCapture } from "@/components/scorer/EmailCapture";
import { StoredScore, StoredComparison } from "@/lib/score-store";

const MODEL_LABELS: Record<string, string> = {
  "gpt-4o": "GPT-4o",
  "claude-sonnet": "Claude Sonnet",
  "claude-opus": "Claude Opus",
  "gemini-2.5-pro": "Gemini 2.5 Pro",
};

function getScoreColor(score: number): string {
  if (score >= 80) return "text-green-600";
  if (score >= 50) return "text-amber-600";
  return "text-red-600";
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function truncate(text: string, len: number): string {
  return text.length > len ? text.slice(0, len) + "..." : text;
}

export default function HistoryPage() {
  const [scores, setScores] = useState<StoredScore[]>([]);
  const [comparisons, setComparisons] = useState<StoredComparison[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"scores" | "comparisons">("scores");

  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch("/api/history");
        const data = await res.json();
        setScores(data.scores ?? []);
        setComparisons(data.comparisons ?? []);
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">History</h1>
          <p className="text-sm text-gray-500 mt-1">
            Your recent prompt scores and comparisons
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-gray-100 rounded-lg p-1 w-fit">
          <button
            onClick={() => setTab("scores")}
            className={`text-sm px-4 py-2 rounded-md transition-colors ${
              tab === "scores"
                ? "bg-white text-gray-900 font-medium shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Scores ({scores.length})
          </button>
          <button
            onClick={() => setTab("comparisons")}
            className={`text-sm px-4 py-2 rounded-md transition-colors ${
              tab === "comparisons"
                ? "bg-white text-gray-900 font-medium shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Comparisons ({comparisons.length})
          </button>
        </div>

        {loading && (
          <div className="text-sm text-gray-400 py-12 text-center">Loading...</div>
        )}

        {/* Scores list */}
        {!loading && tab === "scores" && (
          <div className="space-y-3">
            {scores.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
                <p className="text-sm text-gray-500 mb-3">No scores yet</p>
                <Link
                  href="/"
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Score your first prompt &rarr;
                </Link>
              </div>
            ) : (
              scores.map((entry) => (
                <Link
                  key={entry.id}
                  href={`/score/${entry.id}`}
                  className="block bg-white border border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className={`text-xl font-semibold ${getScoreColor(entry.result.overall)}`}>
                        {entry.result.overall}
                      </span>
                      <ScoreBadge grade={entry.result.grade} />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <span>{MODEL_LABELS[entry.result.model_context] ?? entry.result.model_context}</span>
                      <span>&middot;</span>
                      <span>{timeAgo(entry.createdAt)}</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 font-mono truncate">
                    {truncate(entry.prompt, 120)}
                  </p>
                </Link>
              ))
            )}
          </div>
        )}

        {/* Comparisons list */}
        {!loading && tab === "comparisons" && (
          <div className="space-y-3">
            {comparisons.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
                <p className="text-sm text-gray-500 mb-3">No comparisons yet</p>
                <Link
                  href="/compare"
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Compare your first prompts &rarr;
                </Link>
              </div>
            ) : (
              comparisons.map((entry) => {
                const winner =
                  entry.resultA.overall > entry.resultB.overall
                    ? "A"
                    : entry.resultB.overall > entry.resultA.overall
                    ? "B"
                    : "Tie";
                return (
                  <div
                    key={entry.id}
                    className="bg-white border border-gray-200 rounded-xl p-4"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3 text-sm">
                        <span className="font-medium text-gray-900">
                          {winner === "Tie" ? "Tie" : `Prompt ${winner} wins`}
                        </span>
                        <span className="text-gray-400">
                          {entry.resultA.overall} vs {entry.resultB.overall}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <span>{MODEL_LABELS[entry.modelContext] ?? entry.modelContext}</span>
                        <span>&middot;</span>
                        <span>{timeAgo(entry.createdAt)}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium text-gray-500">A</span>
                          <span className={`text-sm font-semibold ${getScoreColor(entry.resultA.overall)}`}>
                            {entry.resultA.overall}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 font-mono truncate">
                          {truncate(entry.promptA, 80)}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium text-gray-500">B</span>
                          <span className={`text-sm font-semibold ${getScoreColor(entry.resultB.overall)}`}>
                            {entry.resultB.overall}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 font-mono truncate">
                          {truncate(entry.promptB, 80)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        <div className="mt-6 max-w-lg">
          <EmailCapture context="result" />
        </div>
      </main>
    </div>
  );
}
