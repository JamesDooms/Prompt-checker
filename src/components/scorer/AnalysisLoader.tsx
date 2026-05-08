"use client";

import { useEffect, useState } from "react";

const LOADING_MESSAGES = [
  "Reading your prompt...",
  "Checking clarity and structure...",
  "Evaluating guardrails...",
  "Analyzing tone and specificity...",
  "Scoring output format...",
  "Testing model consistency...",
  "Compiling results...",
];

function LoadingSpinner() {
  return (
    <div className="relative w-24 h-24">
      {/* Outer rotating arc — main sweep */}
      <svg
        className="absolute inset-0 w-full h-full animate-[loaderSpin_1.4s_ease-in-out_infinite]"
        viewBox="0 0 100 100"
      >
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke="#d1d5db"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="180 252"
        />
      </svg>

      {/* Inner counter-rotating arc — shorter segment */}
      <svg
        className="absolute inset-0 w-full h-full animate-[loaderSpinReverse_1.8s_ease-in-out_infinite]"
        viewBox="0 0 100 100"
      >
        <circle
          cx="50"
          cy="50"
          r="28"
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="80 176"
        />
      </svg>

    </div>
  );
}

export function AnalysisLoader() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((i) => (i + 1) % LOADING_MESSAGES.length);
    }, 2400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] py-8">
      <div className="mb-6">
        <LoadingSpinner />
      </div>

      {/* Rotating status text */}
      <p
        key={messageIndex}
        className="text-sm text-gray-500 animate-[fadeUp_0.4s_ease-out]"
      >
        {LOADING_MESSAGES[messageIndex]}
      </p>

      {/* Subtle progress dots */}
      <div className="flex gap-1.5 mt-4">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-pulse"
            style={{ animationDelay: `${i * 300}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
