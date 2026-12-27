import { Badge } from "@/components/ui/badge";
import type {
  AdminEventSeverity,
  AdminServiceHealth,
  AdminUserStatus,
} from "@/types/admin.types";

const STATUS_VARIANTS: Record<
  AdminUserStatus,
  "success" | "secondary"
> = {
  active: "success",
  inactive: "secondary",
};

const SERVICE_VARIANTS: Record<
  AdminServiceHealth,
  "success" | "warning" | "destructive"
> = {
  operational: "success",
  degraded: "warning",
  offline: "destructive",
};

const SEVERITY_VARIANTS: Record<
  AdminEventSeverity,
  "secondary" | "warning" | "destructive"
> = {
  info: "secondary",
  warning: "warning",
  error: "destructive",
};

export function AdminStatusBadge({ status }: { status: AdminUserStatus }) {
  return (
    <Badge variant={STATUS_VARIANTS[status]}>
      {status === "active" ? "Active" : "Inactive"}
    </Badge>
  );
}

export function ServiceStatusBadge({ status }: { status: AdminServiceHealth }) {
  const label =
    status === "operational"
      ? "Operational"
      : status === "degraded"
        ? "Degraded"
        : "Offline";
  return <Badge variant={SERVICE_VARIANTS[status]}>{label}</Badge>;
}

export function AdminSeverityBadge({ severity }: { severity: AdminEventSeverity }) {
  return (
    <Badge variant={SEVERITY_VARIANTS[severity]}>
      {severity === "info" ? "Info" : severity === "warning" ? "Warning" : "Error"}
    </Badge>
  );
}
