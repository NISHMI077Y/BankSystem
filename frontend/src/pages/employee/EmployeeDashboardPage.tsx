import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Clock3,
  ShieldAlert,
  UserCheck,
  Users,
} from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { EmployeeMetricCard } from "@/components/employee/EmployeeMetricCard";
import { OperationalActivityList } from "@/components/employee/OperationalActivityList";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchEmployeeOverview,
} from "@/services/employee.service";

function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading employee overview" className="space-y-6">
      <Skeleton className="h-12 w-72" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
    </div>
  );
}

/** Employee overview — /employee/dashboard. */
export default function EmployeeDashboardPage() {
  const overviewQuery = useQuery({
    queryKey: ["employee", "overview"],
    queryFn: fetchEmployeeOverview,
    retry: false,
  });

  if (overviewQuery.isPending) return <DashboardSkeleton />;
  if (overviewQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load employee overview"
        message={
          overviewQuery.error instanceof Error
            ? overviewQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void overviewQuery.refetch()}
        retrying={overviewQuery.isFetching}
      />
    );
  }
  if (!overviewQuery.data) return null;

  const { stats, activities } = overviewQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employee overview"
        description="Monitor customer onboarding, verification workload, and operational activity."
        badge={<Badge variant="navy">Simulated</Badge>}
      />

      <section aria-label="Customer statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <EmployeeMetricCard
          label="Total customers"
          value={stats.totalCustomers}
          icon={Users}
          stat="total"
        />
        <EmployeeMetricCard
          label="Verified customers"
          value={stats.verifiedCustomers}
          icon={UserCheck}
          stat="verified"
        />
        <EmployeeMetricCard
          label="Pending verifications"
          value={stats.pendingVerifications}
          icon={Clock3}
          stat="pending"
          tone="warning"
        />
        <EmployeeMetricCard
          label="High-risk customers"
          value={stats.highRiskCustomers}
          icon={ShieldAlert}
          stat="high-risk"
          tone="danger"
        />
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <CardContent className="p-5 sm:p-6">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">Operational activity summary</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Recent fictional employee actions and review events.
                </p>
              </div>
              <Badge variant="secondary">Live mock feed</Badge>
            </div>
            {activities.length === 0 ? (
              <EmptyState
                icon={Clock3}
                title="No operational activity"
                description="Review events will appear here after mock decisions are made."
              />
            ) : (
              <OperationalActivityList activities={activities} />
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="bg-navy-900 text-white">
            <CardContent className="p-5">
              <p className="text-sm font-semibold">Verification workload</p>
              <p className="mt-2 text-3xl font-semibold tabular-nums">
                {stats.pendingVerifications}
              </p>
              <p className="mt-1 text-xs text-navy-300">
                Open requests need an authorized employee review.
              </p>
              <Button asChild variant="secondary" className="mt-5 w-full">
                <Link to="/employee/verifications">
                  Open verification queue
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-sm font-semibold">Customer directory</p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Search fictional customer profiles, statuses, segments, and risk indicators.
              </p>
              <Button asChild variant="outline" className="mt-5 w-full">
                <Link to="/employee/customers">
                  View all customers
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
