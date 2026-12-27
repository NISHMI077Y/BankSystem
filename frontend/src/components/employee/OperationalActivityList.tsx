import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { OperationalActivity } from "@/types/employee.types";

const STATUS_DOT: Record<OperationalActivity["status"], string> = {
  success: "bg-success",
  warning: "bg-warning",
  info: "bg-brand-500",
  error: "bg-destructive",
};

/** Recent operational events, including mock review actions. */
export function OperationalActivityList({
  activities,
}: {
  activities: OperationalActivity[];
}) {
  return (
    <ol aria-label="Operational activity" className="divide-y divide-border">
      {activities.map((activity) => (
        <li key={activity.id} className="flex gap-3 py-4 first:pt-0 last:pb-0">
          <span
            className={cn(
              "mt-1.5 h-2 w-2 shrink-0 rounded-full",
              STATUS_DOT[activity.status],
            )}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{activity.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {activity.detail}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground/80">
              {formatDateTime(new Date(activity.timestamp))}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
