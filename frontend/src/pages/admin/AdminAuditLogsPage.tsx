import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ScrollText, Search } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { AdminAuditLogTable } from "@/components/admin/AdminAuditLogTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { ADMIN_ACTION_LABELS } from "@/mocks/admin.mock";
import { adminService } from "@/services/admin.service";
import type { AdminActionType, AdminEventSeverity } from "@/types/admin.types";

type ActionFilter = "all" | AdminActionType;
type SeverityFilter = "all" | AdminEventSeverity;

const ACTION_OPTIONS: AdminActionType[] = [
  "authentication",
  "user_management",
  "role_management",
  "fraud_review",
  "system",
  "transaction",
];

function AuditSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading admin audit logs" className="space-y-5">
      <Skeleton className="h-12 w-72" />
      <Skeleton className="h-12" />
      <Skeleton className="h-96" />
    </div>
  );
}

/** Searchable fictional audit activity — /admin/audit-logs. */
export default function AdminAuditLogsPage() {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState<ActionFilter>("all");
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");

  const logsQuery = useQuery({
    queryKey: ["admin", "audit-logs"],
    queryFn: () => adminService.fetchAuditLogs(),
    retry: false,
  });

  const logs = useMemo(() => logsQuery.data ?? [], [logsQuery.data]);
  const filteredLogs = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return logs.filter((log) => {
      const matchesSearch =
        needle.length === 0 ||
        [log.activity, log.user, log.userId, log.details, ADMIN_ACTION_LABELS[log.actionType]].some(
          (value) => value.toLowerCase().includes(needle),
        );
      return (
        matchesSearch &&
        (actionFilter === "all" || log.actionType === actionFilter) &&
        (severityFilter === "all" || log.severity === severityFilter)
      );
    });
  }, [actionFilter, logs, search, severityFilter]);

  const hasActiveFilters =
    search.trim().length > 0 || actionFilter !== "all" || severityFilter !== "all";

  function clearFilters() {
    setSearch("");
    setActionFilter("all");
    setSeverityFilter("all");
  }

  if (logsQuery.isPending) return <AuditSkeleton />;
  if (logsQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load audit logs"
        message={logsQuery.error instanceof Error ? logsQuery.error.message : "Something went wrong."}
        onRetry={() => void logsQuery.refetch()}
        retrying={logsQuery.isFetching}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit logs"
        description="Search fictional activity, users, timestamps, and action types."
        badge={<Badge variant="warning">Simulated</Badge>}
      />

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px_180px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            aria-label="Search audit logs"
            placeholder="Search activity, user, or details"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>
        <NativeSelect
          aria-label="Filter audit logs by action type"
          value={actionFilter}
          onChange={(event) => setActionFilter(event.target.value as ActionFilter)}
        >
          <option value="all">All action types</option>
          {ACTION_OPTIONS.map((action) => (
            <option key={action} value={action}>{ADMIN_ACTION_LABELS[action]}</option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label="Filter audit logs by severity"
          value={severityFilter}
          onChange={(event) => setSeverityFilter(event.target.value as SeverityFilter)}
        >
          <option value="all">All severities</option>
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="error">Error</option>
        </NativeSelect>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {filteredLogs.length} of {logs.length} events
        </p>
        {hasActiveFilters && (
          <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>Clear filters</Button>
        )}
      </div>

      {filteredLogs.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={ScrollText}
              title="No audit events match"
              description="Try a different search term or clear the filters."
              action={hasActiveFilters ? <Button type="button" variant="outline" onClick={clearFilters}>Clear filters</Button> : undefined}
            />
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <AdminAuditLogTable logs={filteredLogs} />
        </Card>
      )}
    </div>
  );
}
