"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { CompareInput } from "@/components/compare/CompareInput";
import { CompareResults } from "@/components/compare/CompareResults";
import { AnalysisLoader } from "@/components/scorer/AnalysisLoader";
import { EmailCapture } from "@/components/scorer/EmailCapture";
import { ScoreResult } from "@/types/scoring";
import { useSessionState, clearSessionState } from "@/hooks/useSessionState";

export default function ComparePage() {
  const [promptA, setPromptA] = useSessionState("compare_promptA", "");
  const [promptB, setPromptB] = useSessionState("compare_promptB", "");
  const [modelContext, setModelContext] = useSessionState("compare_model", "claude-sonnet");
  const [loading, setLoading] = useState(false);
  const [resultA, setResultA] = useSessionState<ScoreResult | null>("compare_resultA", null);
  const [resultB, setResultB] = useSessionState<ScoreResult | null>("compare_resultB", null);
  const [error, setError] = useState<string | null>(null);
  const [userApiKey, setUserApiKey] = useSessionState("compare_apiKey", "");

  const hasComparison = resultA !== null || promptA.trim().length > 0 || promptB.trim().length > 0;

  const handleCompare = async () => {
    if (!promptA.trim() || !promptB.trim() || loading) return;

    setLoading(true);
    setError(null);

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (userApiKey.trim()) {
        headers["x-user-api-key"] = userApiKey.trim();
      }

      const response = await fetch("/api/compare", {
        method: "POST",
        headers,
        body: JSON.stringify({
          promptA: promptA.trim(),
          promptB: promptB.trim(),
          model_context: modelContext,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }

      setResultA(data.resultA);
      setResultB(data.resultB);
    } catch {
      setError("Failed to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleNewComparison = () => {
    clearSessionState("compare_");
    setPromptA("");
    setPromptB("");
    setModelContext("claude-sonnet");
    setResultA(null);
    setResultB(null);
    setError(null);
    // Re-persist the API key since clearSessionState wipes all compare_ keys
    if (userApiKey.trim()) {
      sessionStorage.setItem("compare_apiKey", JSON.stringify(userApiKey));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">A/B Compare</h1>
            <p className="text-sm text-gray-500 mt-1">
              Run two prompts against the same model and see which performs better
            </p>
          </div>

          {hasComparison && (
            <button
              onClick={handleNewComparison}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New comparison
            </button>
          )}
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <CompareInput
            promptA={promptA}
            promptB={promptB}
            onPromptAChange={setPromptA}
            onPromptBChange={setPromptB}
            modelContext={modelContext}
            onModelChange={setModelContext}
            onSubmit={handleCompare}
            loading={loading}
            apiKey={userApiKey}
            onApiKeyChange={setUserApiKey}
          />
        </div>

        {loading && (
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <AnalysisLoader />
          </div>
        )}

        {!loading && resultA && resultB && (
          <CompareResults resultA={resultA} resultB={resultB} />
        )}

        <div className="mt-6 max-w-lg">
          <EmailCapture context="result" />
        </div>
      </main>
    </div>
  );
}
