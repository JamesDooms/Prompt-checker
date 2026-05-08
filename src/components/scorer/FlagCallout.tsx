import { Flag } from "@/types/scoring";

export function FlagCallout({ flag }: { flag: Flag }) {
  const borderColor = flag.severity === "critical" ? "border-red-400" : "border-amber-400";
  const icon = flag.severity === "critical" ? "!" : "i";
  const iconBg = flag.severity === "critical" ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600";

  return (
    <div className={`border-l-2 ${borderColor} pl-3 py-1`}>
      <div className="flex items-start gap-2">
        <span className={`${iconBg} text-xs font-bold w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5`}>
          {icon}
        </span>
        <p className="text-xs text-gray-600 leading-relaxed">{flag.message}</p>
      </div>
    </div>
  );
}
