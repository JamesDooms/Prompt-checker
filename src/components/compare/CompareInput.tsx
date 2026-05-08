"use client";

import { ModelBadge } from "../scorer/ModelBadge";
import { ApiKeyInput } from "../scorer/ApiKeyInput";

interface CompareInputProps {
  promptA: string;
  promptB: string;
  onPromptAChange: (value: string) => void;
  onPromptBChange: (value: string) => void;
  modelContext: string;
  onModelChange: (model: string) => void;
  onSubmit: () => void;
  loading: boolean;
  apiKey?: string;
  onApiKeyChange?: (key: string) => void;
}

export function CompareInput({
  promptA,
  promptB,
  onPromptAChange,
  onPromptBChange,
  modelContext,
  onModelChange,
  onSubmit,
  loading,
  apiKey = "",
  onApiKeyChange,
}: CompareInputProps) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
            Prompt A
          </label>
          <textarea
            value={promptA}
            onChange={(e) => onPromptAChange(e.target.value)}
            placeholder="Paste your first prompt..."
            rows={8}
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-gray-800 font-mono leading-relaxed placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-y"
          />
          <div className="flex justify-end mt-1">
            <span className="text-xs text-gray-400">{promptA.length.toLocaleString()} chars</span>
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
            Prompt B
          </label>
          <textarea
            value={promptB}
            onChange={(e) => onPromptBChange(e.target.value)}
            placeholder="Paste your second prompt..."
            rows={8}
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-gray-800 font-mono leading-relaxed placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-y"
          />
          <div className="flex justify-end mt-1">
            <span className="text-xs text-gray-400">{promptB.length.toLocaleString()} chars</span>
          </div>
        </div>
      </div>

      <div className="flex items-end justify-between gap-4 flex-wrap">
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
        <button
          onClick={onSubmit}
          disabled={loading || !promptA.trim() || !promptB.trim()}
          className="px-6 py-3 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
        >
          Compare prompts
        </button>
      </div>
    </div>
  );
}
