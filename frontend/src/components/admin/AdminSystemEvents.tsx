import { formatDateTime } from "@/lib/format";
import type { AdminSystemEvent } from "@/types/admin.types";
import { AdminSeverityBadge } from "./AdminBadges";

/** Recent fictional system events for the monitoring screen. */
export function AdminSystemEvents({ events }: { events: AdminSystemEvent[] }) {
  return (
    <ol aria-label="Recent system events" className="space-y-4">
      {events.map((event) => (
        <li key={event.id} className="rounded-lg border bg-muted/30 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold">{event.service}</p>
            <AdminSeverityBadge severity={event.severity} />
          </div>
          <p className="mt-2 text-sm leading-relaxed">{event.message}</p>
          <p className="mt-2 text-[11px] text-muted-foreground">
            {formatDateTime(new Date(event.timestamp))} · simulated event
          </p>
        </li>
      ))}
    </ol>
  );
}
