import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, Loader2, RotateCw } from "lucide-react";
import { AccountOverview } from "@/components/dashboard/AccountOverview";
import { IncomeExpenseChart } from "@/components/dashboard/IncomeExpenseChart";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchDashboardOverview } from "@/services/dashboard.service";

function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-32" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-[76px]" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-96 lg:col-span-2" />
        <Skeleton className="h-96" />
      </div>
      <Skeleton className="h-80" />
    </div>
  );
}

function DashboardError({
  message,
  onRetry,
  retrying,
}: {
  message: string;
  onRetry: () => void;
  retrying: boolean;
}) {
  return (
    <Card className="p-6">
      <div className="flex flex-col items-center gap-4 py-10 text-center">
        <span
          className="rounded-full bg-destructive/10 p-4 text-destructive"
          aria-hidden="true"
        >
          <AlertCircle className="h-6 w-6" />
        </span>
        <div>
          <h2 className="text-base font-semibold">
            Couldn&apos;t load your dashboard
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{message}</p>
        </div>
        <Button onClick={onRetry} disabled={retrying}>
          {retrying ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Retrying…
            </>
          ) : (
            <>
              <RotateCw aria-hidden="true" />
              Try again
            </>
          )}
        </Button>
      </div>
    </Card>
  );
}

/** Customer dashboard overview (Screen 03). */
export default function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = (searchParams.get("q") ?? "").trim().toLowerCase();

  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: fetchDashboardOverview,
    retry: false,
    staleTime: 30_000,
  });

  const filteredTransactions = useMemo(() => {
    if (!data) return [];
    if (!searchQuery) return data.transactions;
    return data.transactions.filter(
      (transaction) =>
        transaction.description.toLowerCase().includes(searchQuery) ||
        transaction.category.toLowerCase().includes(searchQuery),
    );
  }, [data, searchQuery]);

  function clearSearch() {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        next.delete("q");
        return next;
      },
      { replace: true },
    );
  }

  if (isPending) return <DashboardSkeleton />;

  if (isError) {
    return (
      <DashboardError
        message={error instanceof Error ? error.message : "Something went wrong."}
        onRetry={() => void refetch()}
        retrying={isFetching}
      />
    );
  }

  return (
    <div className="space-y-6">
      <SummaryCards cards={data.summary} />

      <QuickActions />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <IncomeExpenseChart data={data.chartData} />
        </div>
        <AccountOverview accounts={data.accounts} />
      </div>

      <RecentTransactions
        transactions={filteredTransactions}
        hasQuery={Boolean(searchQuery)}
        onClearSearch={clearSearch}
      />
    </div>
  );
}
