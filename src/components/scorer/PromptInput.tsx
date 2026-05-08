"use client";

import { ModelBadge } from "./ModelBadge";
import { ApiKeyInput } from "./ApiKeyInput";

interface PromptInputProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  modelContext: string;
  onModelChange: (model: string) => void;
  onSubmit: () => void;
  onNewAnalysis?: () => void;
  loading: boolean;
  hasAnalysis?: boolean;
  apiKey?: string;
  onApiKeyChange?: (key: string) => void;
}

export function PromptInput({
  prompt,
  onPromptChange,
  modelContext,
  onModelChange,
  onSubmit,
  onNewAnalysis,
  loading,
  hasAnalysis,
  apiKey = "",
  onApiKeyChange,
}: PromptInputProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
          Prompt Reviewer
        </label>
        <textarea
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          placeholder="Paste your system prompt here..."
          rows={10}
          className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-gray-800 font-mono leading-relaxed placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-y"
        />
        <div className="flex justify-end mt-1">
          <span className="text-xs text-gray-400">
            {prompt.length.toLocaleString()} characters
          </span>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
          Model being used
        </label>
        <div className="flex items-center gap-2.5 flex-wrap">
          <ModelBadge
            model="claude-sonnet"
            selected={modelContext === "claude-sonnet"}
            onClick={() => onModelChange("claude-sonnet")}
          />
          {onApiKeyChange && (
            <>
              <span className="text-xs text-gray-400">or</span>
              <ApiKeyInput apiKey={apiKey} onApiKeyChange={onApiKeyChange} inline />
            </>
          )}
        </div>
      </div>

      {/* Action buttons — paired together */}
      <div>
        <div className="flex gap-3">
          {hasAnalysis && onNewAnalysis && (
            <button
              onClick={onNewAnalysis}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New analysis
            </button>
          )}
          <button
            onClick={onSubmit}
            disabled={loading || !prompt.trim()}
            className={`${hasAnalysis ? "flex-1" : "w-full"} flex items-center justify-center gap-2 px-4 py-3 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            Run analysis
          </button>
        </div>
        {hasAnalysis && (
          <p className="text-xs text-gray-400 mt-1.5">
            New analysis clears the current prompt and results.
          </p>
        )}
      </div>
    </div>
  );
}
