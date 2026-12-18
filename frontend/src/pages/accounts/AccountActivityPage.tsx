import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search, Receipt } from "lucide-react";
import { AccountPageHeader } from "@/components/accounts/AccountPageHeader";
import { EmptyState } from "@/components/EmptyState";
import { FilterSegment, type FilterOption } from "@/components/FilterSegment";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { TransactionsTable } from "@/components/transactions/TransactionsTable";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatLKR } from "@/lib/format";
import {
  fetchAccountActivity,
  fetchAccountById,
} from "@/services/accounts.service";
import type {
  ActivityStatusFilter,
  ActivityTypeFilter,
} from "@/types/accounts.types";

const TYPE_OPTIONS: FilterOption<ActivityTypeFilter>[] = [
  { value: "all", label: "All" },
  { value: "credit", label: "Credits" },
  { value: "debit", label: "Debits" },
];

const STATUS_OPTIONS: { value: ActivityStatusFilter; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "completed", label: "Completed" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
];

function ActivitySkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading activity" className="space-y-6">
      <Skeleton className="h-24" />
      <Skeleton className="h-12" />
      <Skeleton className="h-80" />
    </div>
  );
}

/** Account Activity — /accounts/:accountId/activity */
export default function AccountActivityPage() {
  const { accountId = "" } = useParams();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<ActivityTypeFilter>("all");
  const [statusFilter, setStatusFilter] = useState<ActivityStatusFilter>("all");

  const accountQuery = useQuery({
    queryKey: ["accounts", "detail", accountId],
    queryFn: () => fetchAccountById(accountId),
    retry: false,
    staleTime: 30_000,
  });

  const activityQuery = useQuery({
    queryKey: ["accounts", "activity", accountId],
    queryFn: () => fetchAccountActivity(accountId),
    retry: false,
    staleTime: 30_000,
    enabled: Boolean(accountId),
  });

  const filtered = useMemo(() => {
    const transactions = activityQuery.data ?? [];
    const search = query.trim().toLowerCase();
    return transactions.filter((transaction) => {
      const matchesSearch =
        search.length === 0 ||
        transaction.description.toLowerCase().includes(search) ||
        transaction.category.toLowerCase().includes(search);
      const matchesType =
        typeFilter === "all" || transaction.direction === typeFilter;
      const matchesStatus =
        statusFilter === "all" || transaction.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [activityQuery.data, query, typeFilter, statusFilter]);

  const hasActiveFilters =
    query.trim().length > 0 || typeFilter !== "all" || statusFilter !== "all";

  function clearFilters() {
    setQuery("");
    setTypeFilter("all");
    setStatusFilter("all");
  }

  const account = accountQuery.data;

  if (accountQuery.isPending) return <ActivitySkeleton />;

  if (accountQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load account activity"
        message={
          accountQuery.error instanceof Error
            ? accountQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void accountQuery.refetch()}
        retrying={accountQuery.isFetching}
      />
    );
  }

  if (!account) {
    return (
      <div className="rounded-xl border bg-card shadow-xs">
        <EmptyState
          icon={Receipt}
          title="Account not found"
          description="The account you're looking for doesn't exist or may have been closed."
          action={
            <Button asChild variant="outline" size="sm">
              <Link to="/accounts">Back to My Accounts</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AccountPageHeader
        title="Account Activity"
        description={`${account.name} · ${account.maskedNumber} · Available ${formatLKR(account.balance)}`}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to={`/accounts/${account.id}`}>Account details</Link>
          </Button>
        }
      />

      {/* Toolbar: search + type + status filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72">
          <label htmlFor="activity-search" className="sr-only">
            Search transactions
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="activity-search"
            type="search"
            placeholder="Search description or category…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 bg-card pl-9"
          />
        </div>

        <FilterSegment
          ariaLabel="Filter by direction"
          value={typeFilter}
          options={TYPE_OPTIONS}
          onChange={setTypeFilter}
        />

        <label htmlFor="activity-status" className="sr-only">
          Filter by status
        </label>
        <select
          id="activity-status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as ActivityStatusFilter)
          }
          className="h-10 rounded-md border border-input bg-card px-3 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <span className="text-xs text-muted-foreground" aria-live="polite">
          {filtered.length} transactions
        </span>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transactions</CardTitle>
          <CardDescription>
            Full simulated history for {account.name}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activityQuery.isPending ? (
            <div className="space-y-3" aria-busy="true" aria-label="Loading transactions">
              {Array.from({ length: 5 }, (_, index) => (
                <Skeleton key={index} className="h-12" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No transactions found"
              description="No activity matches your current search or filters."
              action={
                hasActiveFilters ? (
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <TransactionsTable transactions={filtered} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
