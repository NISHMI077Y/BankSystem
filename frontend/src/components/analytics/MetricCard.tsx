import { TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Tone = "positive" | "negative" | "neutral";

interface MetricCardProps {
  label: string;
  value: string;
  /** Comparison vs the previous period (already formatted). */
  changeLabel: string;
  tone: Tone;
  icon: LucideIcon;
}

const TONE_TEXT: Record<Tone, string> = {
  positive: "text-success",
  negative: "text-destructive",
  neutral: "text-muted-foreground",
};

const TONE_BADGE: Record<Tone, string> = {
  positive: "bg-success/10 text-success",
  negative: "bg-destructive/10 text-destructive",
  neutral: "bg-secondary text-secondary-foreground",
};

/** KPI stat card used across the analytics module. */
export function MetricCard({
  label,
  value,
  changeLabel,
  tone,
  icon: Icon,
}: MetricCardProps) {
  const ChangeIcon = tone === "negative" ? TrendingDown : TrendingUp;
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 truncate text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
            {value}
          </p>
          <p
            className={cn(
              "mt-2 flex items-center gap-1 text-xs font-medium",
              TONE_TEXT[tone],
            )}
          >
            {tone !== "neutral" && (
              <ChangeIcon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {changeLabel}
          </p>
        </div>
        <span
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg",
            TONE_BADGE[tone],
          )}
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </Card>
  );
}
