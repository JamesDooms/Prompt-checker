"use client";

import { useState } from "react";
import { PromptInput } from "@/components/scorer/PromptInput";
import { ScoreDisplay } from "@/components/scorer/ScoreDisplay";
import { EmailCapture } from "@/components/scorer/EmailCapture";
import { ShareButton } from "@/components/scorer/ShareButton";
import { Header } from "@/components/layout/Header";
import { ScoreResult } from "@/types/scoring";
import { useSessionState, clearSessionState } from "@/hooks/useSessionState";

export default function Home() {
  const [prompt, setPrompt] = useSessionState("scorer_prompt", "");
  const [modelContext, setModelContext] = useSessionState("scorer_model", "claude-sonnet");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useSessionState<ScoreResult | null>("scorer_result", null);
  const [shareId, setShareId] = useSessionState<string | null>("scorer_shareId", null);
  const [error, setError] = useState<string | null>(null);
  const [userApiKey, setUserApiKey] = useSessionState("scorer_apiKey", "");

  const hasAnalysis = result !== null || prompt.trim().length > 0;

  const handleSubmit = async () => {
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setError(null);

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (userApiKey.trim()) {
        headers["x-user-api-key"] = userApiKey.trim();
      }

      const response = await fetch("/api/score", {
        method: "POST",
        headers,
        body: JSON.stringify({ prompt: prompt.trim(), model_context: modelContext }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }

      const { shareId: sid, ...scoreResult } = data;
      setResult(scoreResult);
      setShareId(sid ?? null);
    } catch {
      setError("Failed to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleNewAnalysis = () => {
    clearSessionState("scorer_");
    setPrompt("");
    setModelContext("claude-sonnet");
    setResult(null);
    setShareId(null);
    setError(null);
    // Re-persist the API key since clearSessionState wipes all scorer_ keys
    if (userApiKey.trim()) {
      sessionStorage.setItem("scorer_apiKey", JSON.stringify(userApiKey));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Score your prompt
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Paste a system prompt and get a structured quality score across 6 dimensions
            </p>
          </div>

          {/* Secondary actions — top-right */}
          {result && shareId && (
            <div className="flex items-center gap-2">
              <ShareButton shareId={shareId} />
            </div>
          )}
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <PromptInput
                prompt={prompt}
                onPromptChange={setPrompt}
                modelContext={modelContext}
                onModelChange={setModelContext}
                onSubmit={handleSubmit}
                onNewAnalysis={handleNewAnalysis}
                loading={loading}
                hasAnalysis={hasAnalysis}
                apiKey={userApiKey}
                onApiKeyChange={setUserApiKey}
              />
            </div>

            <EmailCapture scoreId={shareId ?? undefined} context="result" />
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <ScoreDisplay result={result} loading={loading} />
          </div>
        </div>
      </main>
    </div>
  );
}
