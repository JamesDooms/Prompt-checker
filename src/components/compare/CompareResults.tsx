"use client";

import { ScoreResult } from "@/types/scoring";
import { ScoreCircle } from "../scorer/ScoreCircle";
import { ScoreBadge } from "../scorer/ScoreBadge";
import { DimensionBar } from "../scorer/DimensionBar";
import { FlagCallout } from "../scorer/FlagCallout";

function DiffBadge({ diff }: { diff: number }) {
  if (diff === 0) return null;
  const positive = diff > 0;
  return (
    <span
      className={`text-xs font-medium px-1.5 py-0.5 rounded ${
        positive ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
      }`}
    >
      {positive ? "+" : ""}
      {diff}
    </span>
  );
}

interface CompareResultsProps {
  resultA: ScoreResult;
  resultB: ScoreResult;
}

export function CompareResults({ resultA, resultB }: CompareResultsProps) {
  const overallDiff = resultB.overall - resultA.overall;
  const winner =
    resultA.overall > resultB.overall ? "A" : resultB.overall > resultA.overall ? "B" : "Tie";

  return (
    <div className="space-y-6">
      {/* Winner banner */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
        {winner === "Tie" ? (
          <p className="text-sm font-medium text-gray-600">
            Both prompts scored equally at <span className="font-semibold text-gray-900">{resultA.overall}/100</span>
          </p>
        ) : (
          <p className="text-sm text-gray-600">
            <span className="font-semibold text-gray-900">Prompt {winner}</span> wins by{" "}
            <span className="font-semibold text-gray-900">{Math.abs(overallDiff)} points</span>
          </p>
        )}
      </div>

      {/* Side by side scores */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Prompt A */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              Prompt A
            </span>
            {winner === "A" && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">
                Winner
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <ScoreCircle score={resultA.overall} />
            <ScoreBadge grade={resultA.grade} />
          </div>
          <div className="space-y-3">
            {resultA.dimensions.map((dim, i) => {
              const dimB = resultB.dimensions[i];
              const diff = dim.score - (dimB?.score ?? 0);
              return (
                <div key={dim.name}>
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <DiffBadge diff={diff} />
                  </div>
                  <DimensionBar label={dim.label} score={dim.score} explanation={dim.explanation} subDimensions={dim.sub_dimensions} />
                </div>
              );
            })}
          </div>
          {resultA.flags.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider">
                Flags
              </label>
              {resultA.flags.map((flag, i) => (
                <FlagCallout key={i} flag={flag} />
              ))}
            </div>
          )}
        </div>

        {/* Prompt B */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              Prompt B
            </span>
            {winner === "B" && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">
                Winner
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <ScoreCircle score={resultB.overall} />
            <ScoreBadge grade={resultB.grade} />
          </div>
          <div className="space-y-3">
            {resultB.dimensions.map((dim, i) => {
              const dimA = resultA.dimensions[i];
              const diff = dim.score - (dimA?.score ?? 0);
              return (
                <div key={dim.name}>
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <DiffBadge diff={diff} />
                  </div>
                  <DimensionBar label={dim.label} score={dim.score} explanation={dim.explanation} subDimensions={dim.sub_dimensions} />
                </div>
              );
            })}
          </div>
          {resultB.flags.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider">
                Flags
              </label>
              {resultB.flags.map((flag, i) => (
                <FlagCallout key={i} flag={flag} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Dimension-by-dimension comparison table */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-4">
          Dimension Comparison
        </label>
        <div className="space-y-3">
          {resultA.dimensions.map((dimA, i) => {
            const dimB = resultB.dimensions[i];
            const diff = (dimB?.score ?? 0) - dimA.score;
            return (
              <div key={dimA.name} className="flex items-center gap-3 text-sm">
                <span className="w-28 text-gray-600 shrink-0">{dimA.label}</span>
                <div className="flex-1 flex items-center gap-2">
                  <span className="w-8 text-right font-medium text-gray-900">{dimA.score}</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full relative overflow-hidden">
                    <div
                      className="absolute left-0 top-0 h-full rounded-full bg-blue-400 opacity-60"
                      style={{ width: `${dimA.score}%` }}
                    />
                    <div
                      className="absolute left-0 top-0 h-full rounded-full bg-purple-400 opacity-60"
                      style={{ width: `${dimB?.score ?? 0}%` }}
                    />
                  </div>
                  <span className="w-8 font-medium text-gray-900">{dimB?.score ?? 0}</span>
                </div>
                <DiffBadge diff={diff} />
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-4 mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <span className="w-3 h-2 rounded-sm bg-blue-400 opacity-60" /> Prompt A
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <span className="w-3 h-2 rounded-sm bg-purple-400 opacity-60" /> Prompt B
          </div>
        </div>
      </div>
    </div>
  );
}
