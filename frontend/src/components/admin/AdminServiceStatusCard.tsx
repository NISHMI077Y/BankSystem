import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
import type { AdminServiceStatus } from "@/types/admin.types";
import { ServiceStatusBadge } from "./AdminBadges";

/** Reusable mock service-health card for system monitoring. */
export function AdminServiceStatusCard({ service }: { service: AdminServiceStatus }) {
  const StatusIcon =
    service.status === "operational"
      ? CheckCircle2
      : service.status === "degraded"
        ? AlertTriangle
        : XCircle;

  return (
    <Card data-service-id={service.id} data-service-status={service.status}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <span
            className={
              service.status === "operational"
                ? "text-success"
                : service.status === "degraded"
                  ? "text-warning"
                  : "text-destructive"
            }
            aria-hidden="true"
          >
            <StatusIcon className="h-5 w-5" />
          </span>
          <ServiceStatusBadge status={service.status} />
        </div>
        <h3 className="mt-4 text-sm font-semibold">{service.name}</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{service.description}</p>
        <dl className="mt-5 grid grid-cols-2 gap-4 text-xs">
          <div>
            <dt className="text-muted-foreground">Mock uptime</dt>
            <dd className="mt-1 font-medium tabular-nums">{service.uptime}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Latency</dt>
            <dd className="mt-1 font-medium tabular-nums">
              {service.latencyMs === null ? "—" : `${service.latencyMs} ms`}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-muted-foreground">Last checked (mock)</dt>
            <dd className="mt-1">{formatDateTime(new Date(service.lastChecked))}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
