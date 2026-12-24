import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatLKR } from "@/lib/format";
import type { CategoryTotal } from "@/lib/analytics";

interface CategoryBreakdownProps {
  totals: CategoryTotal[];
  rangeLabel: string;
}

/**
 * Expense breakdown: category name, total, percentage and an accessible
 * progress bar per row (sorted by amount, mirroring the donut).
 */
export function CategoryBreakdown({
  totals,
  rangeLabel,
}: CategoryBreakdownProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base">Expense breakdown</CardTitle>
        <CardDescription>{rangeLabel} · simulated</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {totals.map((entry) => (
            <li key={entry.category} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium">{entry.category}</span>
                <span className="tabular-nums text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {formatLKR(entry.amount)}
                  </span>{" "}
                  · {entry.percent}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${entry.category} share of spending`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={entry.percent}
                aria-valuetext={`${entry.percent}%`}
                className="h-2 w-full overflow-hidden rounded-full bg-muted"
              >
                <div
                  className="h-full rounded-full bg-brand-500 transition-all"
                  style={{ width: `${entry.percent}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
