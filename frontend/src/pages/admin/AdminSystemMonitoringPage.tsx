import { useQuery } from "@tanstack/react-query";
import { Activity } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { AdminApiActivityChart } from "@/components/admin/AdminApiActivityChart";
import { AdminServiceStatusCard } from "@/components/admin/AdminServiceStatusCard";
import { AdminSystemEvents } from "@/components/admin/AdminSystemEvents";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { adminService } from "@/services/admin.service";

function MonitoringSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading system monitoring" className="space-y-6">
      <Skeleton className="h-12 w-80" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} className="h-56" />)}
      </div>
      <Skeleton className="h-96" />
    </div>
  );
}

/** Fictional service health and API activity — /admin/system-monitoring. */
export default function AdminSystemMonitoringPage() {
  const monitoringQuery = useQuery({
    queryKey: ["admin", "monitoring"],
    queryFn: () => adminService.fetchMonitoring(),
    retry: false,
  });

  if (monitoringQuery.isPending) return <MonitoringSkeleton />;
  if (monitoringQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load system monitoring"
        message={monitoringQuery.error instanceof Error ? monitoringQuery.error.message : "Something went wrong."}
        onRetry={() => void monitoringQuery.refetch()}
        retrying={monitoringQuery.isFetching}
      />
    );
  }
  if (!monitoringQuery.data) return null;

  const { services, apiActivity, events } = monitoringQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="System monitoring"
        description="Explore simulated service status, API activity, and recent system events."
        badge={<Badge variant="warning">Mock monitoring</Badge>}
      />

      <section aria-label="Service status cards" className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {services.map((service) => <AdminServiceStatusCard key={service.id} service={service} />)}
      </section>

      <AdminApiActivityChart points={apiActivity} />

      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <Activity className="h-4 w-4 text-brand-600" aria-hidden="true" />
            <h2 className="text-base font-semibold">Recent system events</h2>
          </div>
          <AdminSystemEvents events={events} />
        </CardContent>
      </Card>
    </div>
  );
}
