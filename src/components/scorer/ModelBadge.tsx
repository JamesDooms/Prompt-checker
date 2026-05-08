const MODEL_COLORS: Record<string, { bg: string; text: string; selectedBg: string }> = {
  "gpt-4o": { bg: "bg-gray-100", text: "text-gray-600", selectedBg: "bg-amber-100 text-amber-800 border-amber-300" },
  "claude-sonnet": { bg: "bg-gray-100", text: "text-gray-600", selectedBg: "bg-blue-100 text-blue-800 border-blue-300" },
  "claude-opus": { bg: "bg-gray-100", text: "text-gray-600", selectedBg: "bg-purple-100 text-purple-800 border-purple-300" },
  "gemini-2.5-pro": { bg: "bg-gray-100", text: "text-gray-600", selectedBg: "bg-teal-100 text-teal-800 border-teal-300" },
};

const MODEL_LABELS: Record<string, string> = {
  "gpt-4o": "GPT-4o",
  "claude-sonnet": "Claude Sonnet",
  "claude-opus": "Claude Opus",
  "gemini-2.5-pro": "Gemini 2.5 Pro",
};

interface ModelBadgeProps {
  model: string;
  selected: boolean;
  onClick: () => void;
}

export function ModelBadge({ model, selected, onClick }: ModelBadgeProps) {
  const colors = MODEL_COLORS[model] ?? { bg: "bg-gray-100", text: "text-gray-600", selectedBg: "bg-gray-200 text-gray-800 border-gray-400" };
  const label = MODEL_LABELS[model] ?? model;

  return (
    <button
      onClick={onClick}
      className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-all ${
        selected
          ? `${colors.selectedBg} border-current`
          : `${colors.bg} ${colors.text} border-transparent hover:border-gray-300`
      }`}
    >
      {label}
    </button>
  );
}

export const AVAILABLE_MODELS = Object.keys(MODEL_LABELS);
