"use client";

import { ScoreResult } from "@/types/scoring";
import { ScoreBadge } from "./ScoreBadge";
import { ScoreCircle } from "./ScoreCircle";
import { DimensionBar } from "./DimensionBar";
import { FlagCallout } from "./FlagCallout";
import { RewriteSuggestion } from "./RewriteSuggestion";
import { AnalysisLoader } from "./AnalysisLoader";

interface ScoreDisplayProps {
  result: ScoreResult | null;
  loading?: boolean;
}

export function ScoreDisplay({ result, loading }: ScoreDisplayProps) {
  if (loading) {
    return <AnalysisLoader />;
  }

  if (!result) {
    return (
      <div className="flex items-center justify-center h-full min-h-[300px]">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <p className="text-sm text-gray-500">
            Paste a prompt and run analysis to see your score
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overall score + share */}
      <div>
        <div className="mb-4">
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider">
            Quality score
          </label>
        </div>
        <div className="flex items-center gap-5 mb-4">
          <ScoreCircle score={result.overall} />
          <ScoreBadge grade={result.grade} />
        </div>
      </div>

      {/* Dimension scores */}
      <div className="space-y-3">
        {result.dimensions.map((dim) => (
          <DimensionBar
            key={dim.name}
            label={dim.label}
            score={dim.score}
            explanation={dim.explanation}
            subDimensions={dim.sub_dimensions}
          />
        ))}
      </div>

      {/* Flags */}
      {result.flags.length > 0 && (
        <div className="space-y-2">
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider">
            Flags
          </label>
          {result.flags.map((flag, i) => (
            <FlagCallout key={i} flag={flag} />
          ))}
        </div>
      )}

      {/* Rewrite suggestion */}
      {result.rewrite && <RewriteSuggestion rewrite={result.rewrite} />}
    </div>
  );
}
