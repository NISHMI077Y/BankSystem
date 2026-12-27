import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowRight, CreditCard, ShieldAlert, Users } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { AdminActivityChart } from "@/components/admin/AdminActivityChart";
import { AdminMetricCard } from "@/components/admin/AdminMetricCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { adminService } from "@/services/admin.service";

function AdminDashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading admin dashboard" className="space-y-6">
      <Skeleton className="h-12 w-72" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28" />
        ))}
      </div>
      <Skeleton className="h-96" />
    </div>
  );
}

/** Super admin overview — /admin/dashboard. */
export default function AdminDashboardPage() {
  const dashboardQuery = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => adminService.fetchDashboard(),
    retry: false,
  });

  if (dashboardQuery.isPending) return <AdminDashboardSkeleton />;
  if (dashboardQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load admin dashboard"
        message={
          dashboardQuery.error instanceof Error
            ? dashboardQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void dashboardQuery.refetch()}
        retrying={dashboardQuery.isFetching}
      />
    );
  }
  if (!dashboardQuery.data) return null;

  const { stats, activity } = dashboardQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin dashboard"
        description="Fictional platform totals and mock system activity for the super admin demo."
        badge={<Badge variant="warning">Mock metrics</Badge>}
      />

      <section aria-label="Admin statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminMetricCard label="Total customers" value={stats.totalCustomers} icon={Users} stat="admin-customers" />
        <AdminMetricCard label="Active accounts" value={stats.activeAccounts} icon={CreditCard} stat="admin-accounts" />
        <AdminMetricCard label="Total transactions" value={stats.totalTransactions} icon={CreditCard} stat="admin-transactions" />
        <AdminMetricCard label="Pending fraud alerts" value={stats.pendingFraudAlerts} icon={ShieldAlert} stat="admin-fraud" tone="warning" />
      </section>

      <AdminActivityChart points={activity} />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="p-5">
            <h2 className="text-base font-semibold">User administration</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Browse fictional customers and employees, review statuses, and simulate role changes.
            </p>
            <Button asChild variant="outline" className="mt-5">
              <Link to="/admin/users">
                Open user management
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <h2 className="text-base font-semibold">System monitoring</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Explore simulated service health, API activity, and recent system events.
            </p>
            <Button asChild variant="outline" className="mt-5">
              <Link to="/admin/system-monitoring">
                Open mock monitoring
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
