import { cn } from "@/lib/utils";
import type { FraudRiskLevel } from "@/types/fraud.types";
import { FraudRiskBadge } from "./FraudBadges";

const BAR_COLORS: Record<FraudRiskLevel, string> = {
  low: "bg-success",
  medium: "bg-warning",
  high: "bg-orange-600",
  critical: "bg-red-700",
};

interface RiskScoreProps {
  score: number;
  level: FraudRiskLevel;
  compact?: boolean;
}

/** Score supplied by mock data, with an accessible 0–100 indicator. */
export function RiskScore({
  score,
  level,
  compact = false,
}: RiskScoreProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-muted-foreground">
          Mock risk score
        </span>
        <span className="text-sm font-semibold tabular-nums">{score}/100</span>
      </div>
      <div
        role="progressbar"
        aria-label={`Mock risk score ${score} out of 100`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
        aria-valuetext={`${score} out of 100, ${level} risk, supplied by mock data`}
        className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn("h-full rounded-full", BAR_COLORS[level])}
          style={{ width: `${score}%` }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <FraudRiskBadge level={level} />
        {!compact && (
          <span className="text-[11px] text-muted-foreground">
            Classification supplied by mock data
          </span>
        )}
      </div>
    </div>
  );
}
