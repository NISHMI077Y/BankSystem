/**
 * Single budget tile: category, limit, spent, remaining, an accessible
 * progress bar and a status warning when spending nears the limit.
 */

import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatLKR } from "@/lib/format";
import { monthLongLabel } from "@/lib/analytics";
import { evaluateBudget } from "@/services/budget.service";
import type { Budget } from "@/types/budget.types";
import { cn } from "@/lib/utils";

const STATUS_META: Record<
  Budget["id"] extends never ? never : ReturnType<typeof evaluateBudget>["status"],
  { label: string; badge: "success" | "warning" | "destructive"; bar: string }
> = {
  "on-track": { label: "On track", badge: "success", bar: "bg-brand-500" },
  approaching: {
    label: "Approaching limit",
    badge: "warning",
    bar: "bg-warning",
  },
  over: { label: "Over budget", badge: "destructive", bar: "bg-destructive" },
};

interface BudgetCardProps {
  budget: Budget;
  onEdit: (budget: Budget) => void;
}

export function BudgetCard({ budget, onEdit }: BudgetCardProps) {
  const { spent, remaining, percent, status } = evaluateBudget(budget);
  const meta = STATUS_META[status];
  const warning =
    status === "over"
      ? `Spending exceeds the LKR ${budget.limit.toLocaleString("en-LK")} limit by ${formatLKR(-remaining)}.`
      : status === "approaching"
        ? `Spending is approaching the LKR ${budget.limit.toLocaleString("en-LK")} limit — ${formatLKR(remaining)} left.`
        : null;

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
        <div className="min-w-0">
          <p className="text-sm font-semibold">{budget.category}</p>
          <p className="text-xs text-muted-foreground">
            {monthLongLabel(budget.month)}
          </p>
        </div>
        <Badge variant={meta.badge}>{meta.label}</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-muted-foreground">Limit</dt>
            <dd className="font-medium tabular-nums">
              {formatLKR(budget.limit)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Spent</dt>
            <dd className="font-medium tabular-nums">{formatLKR(spent)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Remaining</dt>
            <dd
              className={cn(
                "font-medium tabular-nums",
                remaining < 0 && "text-destructive",
              )}
            >
              {formatLKR(remaining)}
            </dd>
          </div>
        </dl>

        <div
          role="progressbar"
          aria-label={`${budget.category} budget usage for ${monthLongLabel(budget.month)}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(percent, 100)}
          aria-valuetext={`${percent}% of ${formatLKR(budget.limit)} used`}
          className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className={cn("h-full rounded-full transition-all", meta.bar)}
            style={{ width: `${Math.min(percent, 100)}%` }}
          />
        </div>
        <p className="text-xs tabular-nums text-muted-foreground">
          {percent}% used
        </p>

        {warning && (
          <p
            role="status"
            className={cn(
              "flex items-start gap-2 rounded-md border px-3 py-2 text-xs font-medium",
              status === "over"
                ? "border-destructive/30 bg-destructive/5 text-destructive"
                : "border-warning/40 bg-warning/5 text-warning-foreground",
            )}
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>{warning}</span>
          </p>
        )}

        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => onEdit(budget)}
        >
          Edit budget
        </Button>
      </CardContent>
    </Card>
  );
}
