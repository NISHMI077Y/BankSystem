import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, ShieldAlert, ShieldCheck } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { EmployeeMetricCard } from "@/components/employee/EmployeeMetricCard";
import { FraudAlertCard } from "@/components/fraud/FraudAlertCard";
import { FraudDisclaimer } from "@/components/fraud/FraudDisclaimer";
import { SuspiciousTransactionTable } from "@/components/fraud/SuspiciousTransactionTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  calculateFraudStats,
  fraudService,
} from "@/services/fraud.service";
import type {
  FraudReviewStatus,
  FraudRiskLevel,
} from "@/types/fraud.types";

type StatusFilter = "all" | FraudReviewStatus;
type RiskFilter = "all" | FraudRiskLevel;

function FraudOverviewSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading fraud alerts" className="space-y-6">
      <Skeleton className="h-12 w-80" />
      <Skeleton className="h-16" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-56" />
        ))}
      </div>
    </div>
  );
}

/** Mock fraud alert overview — /employee/fraud. */
export default function FraudAlertsPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("all");
  const [search, setSearch] = useState("");

  const alertsQuery = useQuery({
    queryKey: ["fraud", "alerts"],
    queryFn: () => fraudService.fetchAlerts(),
    retry: false,
  });

  const records = useMemo(() => alertsQuery.data ?? [], [alertsQuery.data]);
  const stats = useMemo(
    () => calculateFraudStats(records.map((record) => record.alert)),
    [records],
  );
  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();
    return records.filter(({ alert, customer }) => {
      if (statusFilter !== "all" && alert.status !== statusFilter) return false;
      if (riskFilter !== "all" && alert.riskLevel !== riskFilter) return false;
      if (!term) return true;
      return [
        alert.id,
        alert.reason,
        customer.name,
        customer.email,
        ...alert.transactions.flatMap((transaction) => [
          transaction.description,
          transaction.merchant,
          transaction.reference,
        ]),
      ].some((value) => value.toLowerCase().includes(term));
    });
  }, [records, riskFilter, search, statusFilter]);

  const transactionCount = filteredRecords.reduce(
    (total, record) => total + record.alert.transactions.length,
    0,
  );
  const filtersActive =
    statusFilter !== "all" || riskFilter !== "all" || search.trim() !== "";

  function clearFilters() {
    setStatusFilter("all");
    setRiskFilter("all");
    setSearch("");
  }

  if (alertsQuery.isPending) return <FraudOverviewSkeleton />;
  if (alertsQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load fraud alerts"
        message={
          alertsQuery.error instanceof Error
            ? alertsQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void alertsQuery.refetch()}
        retrying={alertsQuery.isFetching}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fraud alert overview"
        description="Review fictional suspicious transactions and investigation status."
        badge={<Badge variant="warning">Mock data</Badge>}
      />

      <FraudDisclaimer />

      <section aria-label="Fraud alert statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <EmployeeMetricCard
          label="Total alerts"
          value={stats.totalAlerts}
          icon={ShieldAlert}
          stat="fraud-total"
        />
        <EmployeeMetricCard
          label="Open alerts"
          value={stats.openAlerts}
          icon={ShieldCheck}
          stat="fraud-open"
          tone="warning"
        />
        <EmployeeMetricCard
          label="High / critical alerts"
          value={stats.highRiskAlerts}
          icon={ShieldAlert}
          stat="fraud-high-risk"
          tone="danger"
        />
        <EmployeeMetricCard
          label="Escalated alerts"
          value={stats.escalatedAlerts}
          icon={ShieldAlert}
          stat="fraud-escalated"
          tone="warning"
        />
      </section>

      <Card>
        <CardContent className="p-4 sm:p-5">
          <div className="grid items-end gap-4 md:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_220px_220px_auto]">
            <div>
              <label htmlFor="fraud-search" className="mb-1 block text-xs font-medium text-muted-foreground">
                Search alerts
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="fraud-search"
                  aria-label="Search fraud alerts"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Customer, alert, or transaction"
                  className="pl-9"
                />
              </div>
            </div>
            <div>
              <label htmlFor="fraud-status-filter" className="mb-1 block text-xs font-medium text-muted-foreground">
                Review status
              </label>
              <NativeSelect
                id="fraud-status-filter"
                aria-label="Filter fraud alerts by review status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
              >
                <option value="all">All statuses</option>
                <option value="open">Open</option>
                <option value="reviewed">Reviewed</option>
                <option value="escalated">Escalated</option>
                <option value="dismissed">Dismissed</option>
              </NativeSelect>
            </div>
            <div>
              <label htmlFor="fraud-risk-filter" className="mb-1 block text-xs font-medium text-muted-foreground">
                Risk level
              </label>
              <NativeSelect
                id="fraud-risk-filter"
                aria-label="Filter fraud alerts by risk level"
                value={riskFilter}
                onChange={(event) => setRiskFilter(event.target.value as RiskFilter)}
              >
                <option value="all">All risk levels</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </NativeSelect>
            </div>
            <Button type="button" variant="outline" onClick={clearFilters} disabled={!filtersActive}>
              Clear filters
            </Button>
          </div>
          <p role="status" className="mt-4 text-sm text-muted-foreground">
            {filteredRecords.length} of {records.length} alerts · {transactionCount} suspicious transactions
          </p>
        </CardContent>
      </Card>

      {filteredRecords.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={ShieldCheck}
              title="No fraud alerts match"
              description="Try clearing the search or changing the review and risk filters."
              action={
                filtersActive ? (
                  <Button type="button" variant="outline" onClick={clearFilters}>
                    Show all alerts
                  </Button>
                ) : undefined
              }
            />
          </CardContent>
        </Card>
      ) : (
        <>
          <section aria-label="Fraud alerts" className="grid items-start gap-4 xl:grid-cols-2">
            {filteredRecords.map((record) => (
              <FraudAlertCard key={record.alert.id} record={record} />
            ))}
          </section>

          <Card>
            <CardContent className="p-0">
              <div className="border-b px-5 py-4">
                <h2 className="text-base font-semibold">Suspicious transactions</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Fictional transactions associated with the filtered alerts. Amounts are in LKR.
                </p>
              </div>
              <SuspiciousTransactionTable records={filteredRecords} />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
