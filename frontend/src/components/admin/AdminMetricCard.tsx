import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AdminMetricCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  stat: string;
  tone?: "default" | "warning" | "danger";
}

/** Reusable admin KPI card with stable hooks for route smoke tests. */
export function AdminMetricCard({
  label,
  value,
  icon: Icon,
  stat,
  tone = "default",
}: AdminMetricCardProps) {
  return (
    <Card data-stat={stat}>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
              tone === "warning"
                ? "bg-warning/10 text-warning"
                : tone === "danger"
                  ? "bg-destructive/10 text-destructive"
                  : "bg-brand-50 text-brand-600",
            )}
            aria-hidden="true"
          >
            <Icon className="h-4 w-4" />
          </span>
        </div>
        <p
          data-stat-value={stat}
          className="mt-3 text-2xl font-semibold tabular-nums"
        >
          {value.toLocaleString("en-US")}
        </p>
      </CardContent>
    </Card>
  );
}
