"use client";

import { useState } from "react";
import { SubDimensionScore } from "@/types/scoring";

function getBarColor(score: number): string {
  if (score >= 80) return "bg-green-500";
  if (score >= 50) return "bg-amber-500";
  return "bg-red-500";
}

interface DimensionBarProps {
  label: string;
  score: number;
  explanation: string;
  subDimensions?: SubDimensionScore[];
}

export function DimensionBar({ label, score, explanation, subDimensions }: DimensionBarProps) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div className="flex justify-between items-center text-sm mb-1">
        <div className="flex items-center gap-1.5">
          <span className="text-gray-600">{label}</span>
          <button
            onClick={() => setOpen(!open)}
            className="text-gray-300 hover:text-gray-500 transition-colors"
            aria-label={`Details for ${label}`}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>
        <span className="font-medium text-gray-900">{score}</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${getBarColor(score)}`}
          style={{ width: `${score}%` }}
        />
      </div>
      {open && (
        <div className="mt-1.5 pl-0.5">
          <p className="text-xs text-gray-500 leading-relaxed">
            {explanation}
          </p>
          {subDimensions && subDimensions.length > 0 && (
            <div className="mt-2.5 ml-3 space-y-2 border-l-2 border-gray-100 pl-3">
              {subDimensions.map((sub) => (
                <div key={sub.name}>
                  <div className="flex justify-between items-center text-xs mb-0.5">
                    <span className="text-gray-500">{sub.label}</span>
                    <span className="font-medium text-gray-700">{sub.score}</span>
                  </div>
                  <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ease-out ${getBarColor(sub.score)}`}
                      style={{ width: `${sub.score}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">
                    {sub.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
