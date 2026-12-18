import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Wallet, X } from "lucide-react";
import { AccountCard } from "@/components/accounts/AccountCard";
import { EmptyState } from "@/components/EmptyState";
import { FilterSegment, type FilterOption } from "@/components/FilterSegment";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatLKR } from "@/lib/format";
import { fetchAccounts } from "@/services/accounts.service";
import type { AccountTypeFilter } from "@/types/accounts.types";

const TYPE_OPTIONS: FilterOption<AccountTypeFilter>[] = [
  { value: "all", label: "All" },
  { value: "savings", label: "Savings" },
  { value: "current", label: "Current" },
];

function AccountsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading accounts" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <Skeleton key={index} className="h-56" />
        ))}
      </div>
    </div>
  );
}

/** My Accounts — /accounts */
export default function AccountsListPage() {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<AccountTypeFilter>("all");

  const {
    data: accounts,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["accounts", "list"],
    queryFn: fetchAccounts,
    retry: false,
    staleTime: 30_000,
  });

  const filtered = useMemo(() => {
    if (!accounts) return [];
    const search = query.trim().toLowerCase();
    return accounts.filter((account) => {
      const matchesSearch =
        search.length === 0 ||
        account.name.toLowerCase().includes(search) ||
        account.maskedNumber.toLowerCase().includes(search) ||
        account.type.toLowerCase().includes(search);
      const matchesType =
        typeFilter === "all" ||
        account.type.toLowerCase() === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [accounts, query, typeFilter]);

  const hasActiveFilters = query.trim().length > 0 || typeFilter !== "all";

  function clearFilters() {
    setQuery("");
    setTypeFilter("all");
  }

  const totalBalance = accounts?.reduce(
    (sum, account) => sum + account.balance,
    0,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My Accounts</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your savings and current accounts in one place.
          </p>
        </div>
        {typeof totalBalance === "number" && (
          <div className="rounded-xl border bg-card px-4 py-3 shadow-xs">
            <p className="text-xs text-muted-foreground">Combined balance</p>
            <p className="text-lg font-semibold tracking-tight tabular-nums">
              {formatLKR(totalBalance)}
            </p>
          </div>
        )}
      </div>

      {/* Toolbar: search + type filter */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72">
          <label htmlFor="account-search" className="sr-only">
            Search accounts
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="account-search"
            type="search"
            placeholder="Search by name or number…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 bg-card pl-9"
          />
        </div>

        <FilterSegment
          ariaLabel="Filter accounts by type"
          value={typeFilter}
          options={TYPE_OPTIONS}
          onChange={setTypeFilter}
        />

        {accounts && (
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {filtered.length} of {accounts.length} accounts
          </span>
        )}

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </div>

      {isPending ? (
        <AccountsSkeleton />
      ) : isError ? (
        <QueryErrorCard
          title="Couldn't load your accounts"
          message={
            error instanceof Error ? error.message : "Something went wrong."
          }
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border bg-card shadow-xs">
          <EmptyState
            icon={Wallet}
            title="No accounts found"
            description="No accounts match your current search or filter."
            action={
              hasActiveFilters ? (
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((account) => (
            <AccountCard key={account.id} account={account} />
          ))}
        </div>
      )}

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Badge variant="success">Active</Badge>
        All accounts shown are active. Simulated data — no real accounts.
      </p>
    </div>
  );
}
