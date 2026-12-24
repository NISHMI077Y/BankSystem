import {
  Activity,
  Lightbulb,
  PiggyBank,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Insight } from "@/lib/analytics";

const INSIGHT_ICONS: Record<Insight["id"], LucideIcon> = {
  "top-category": Trophy,
  "monthly-change": Activity,
  savings: PiggyBank,
  budget: Lightbulb,
};

const INSIGHT_TONE: Record<Insight["id"], string> = {
  "top-category": "bg-brand-50 text-brand-600",
  "monthly-change": "bg-warning/10 text-warning",
  savings: "bg-success/10 text-success",
  budget: "bg-navy-50 text-navy-700",
};

interface InsightsListProps {
  insights: Insight[];
}

/**
 * Financial insights: every item is computed by lib/analytics.ts from the
 * mock data — the module never invents financial facts.
 */
export function InsightsList({ insights }: InsightsListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Financial insights</CardTitle>
        <CardDescription>
          Calculated from the selected period — deterministic, not generated
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-4 md:grid-cols-2">
          {insights.map((insight) => {
            const Icon = INSIGHT_ICONS[insight.id];
            return (
              <li
                key={insight.id}
                className="flex gap-3 rounded-lg border border-border/70 p-4"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${INSIGHT_TONE[insight.id]}`}
                  aria-hidden="true"
                >
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{insight.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {insight.detail}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
