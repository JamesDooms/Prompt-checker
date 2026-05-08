import { Grade } from "@/types/scoring";

const GRADE_CONFIG: Record<Grade, { label: string; className: string }> = {
  needs_work: { label: "Needs work", className: "bg-red-50 text-red-700 border-red-200" },
  good: { label: "Good", className: "bg-amber-50 text-amber-700 border-amber-200" },
  excellent: { label: "Excellent", className: "bg-green-50 text-green-700 border-green-200" },
};

export function ScoreBadge({ grade }: { grade: Grade }) {
  const config = GRADE_CONFIG[grade];
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${config.className}`}>
      {config.label}
    </span>
  );
}
