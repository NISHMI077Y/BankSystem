import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Search } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import {
  FilterSegment,
  type FilterOption,
} from "@/components/FilterSegment";
import { PageHeader } from "@/components/PageHeader";
import { Pagination } from "@/components/Pagination";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { TransactionHistoryTable } from "@/components/transactions/TransactionHistoryTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { downloadTextFile } from "@/lib/download-file";
import { generateTransactionCsv } from "@/lib/transaction-csv";
import { MOCK_ACCOUNTS } from "@/mocks/accounts.mock";
import { fetchTransactions } from "@/services/transactions.service";
import type { ActivityStatusFilter } from "@/types/accounts.types";
import type { TransactionDirection } from "@/types/dashboard.types";

const PAGE_SIZE = 8;

type DirectionFilter = "all" | TransactionDirection;

const DIRECTION_OPTIONS: FilterOption<DirectionFilter>[] = [
  { value: "all", label: "All" },
  { value: "credit", label: "Credits" },
  { value: "debit", label: "Debits" },
];

const STATUS_OPTIONS: FilterOption<ActivityStatusFilter>[] = [
  { value: "all", label: "All statuses" },
  { value: "completed", label: "Completed" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
];

function HistorySkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading transactions" className="space-y-4">
      <Skeleton className="h-12" />
      <Skeleton className="h-40" />
      <Skeleton className="h-8 w-64" />
    </div>
  );
}

/** Transaction history — /transactions */
export default function TransactionsHistoryPage() {
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<ActivityStatusFilter>("all");
  const [direction, setDirection] = useState<DirectionFilter>("all");
  const [page, setPage] = useState(1);

  const transactionsQuery = useQuery({
    queryKey: ["transactions", "list"],
    queryFn: fetchTransactions,
    retry: false,
    staleTime: 30_000,
  });

  const transactions = transactionsQuery.data ?? [];

  const categories = useMemo(() => {
    const set = new Set(transactions.map((tx) => tx.category));
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [transactions]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      const matchesSearch =
        needle.length === 0 ||
        tx.description.toLowerCase().includes(needle) ||
        tx.id.toLowerCase().includes(needle);
      const matchesFrom = from.length === 0 || tx.date >= from;
      const matchesTo = to.length === 0 || tx.date <= to;
      const matchesCategory = category === "all" || tx.category === category;
      const matchesStatus = status === "all" || tx.status === status;
      const matchesDirection =
        direction === "all" || tx.direction === direction;
      return (
        matchesSearch &&
        matchesFrom &&
        matchesTo &&
        matchesCategory &&
        matchesStatus &&
        matchesDirection
      );
    });
  }, [transactions, search, from, to, category, status, direction]);

  // Any filter change returns the user to page 1.
  useEffect(() => {
    setPage(1);
  }, [search, from, to, category, status, direction]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const hasActiveFilters =
    search.trim().length > 0 ||
    from.length > 0 ||
    to.length > 0 ||
    category !== "all" ||
    status !== "all" ||
    direction !== "all";

  function clearFilters() {
    setSearch("");
    setFrom("");
    setTo("");
    setCategory("all");
    setStatus("all");
    setDirection("all");
  }

  function handleExport() {
    const accountNameById: Record<string, string> = Object.fromEntries(
      MOCK_ACCOUNTS.map((account) => [account.id, account.name]),
    );
    const csv = generateTransactionCsv(
      filtered,
      {
        search: search.trim(),
        from,
        to,
        category,
        status,
        direction,
      },
      accountNameById,
    );
    const today = new Date().toISOString().slice(0, 10);
    downloadTextFile(
      `nexus-transactions-${today}.csv`,
      csv,
      "text/csv;charset=utf-8",
    );
  }

  if (transactionsQuery.isPending) return <HistorySkeleton />;

  if (transactionsQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load transactions"
        message={
          transactionsQuery.error instanceof Error
            ? transactionsQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void transactionsQuery.refetch()}
        retrying={transactionsQuery.isFetching}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="Full simulated history across your accounts — search, filter and export."
        badge={<Badge variant="navy">Simulated</Badge>}
        actions={
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={filtered.length === 0}
          >
            <Download aria-hidden="true" />
            Export CSV
          </Button>
        }
      />

      {/* Filters */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <div className="relative md:col-span-2 lg:col-span-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            aria-label="Search transactions"
            placeholder="Search description or reference"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="tx-date-from"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              From
            </label>
            <Input
              id="tx-date-from"
              type="date"
              aria-label="From date"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="tx-date-to"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              To
            </label>
            <Input
              id="tx-date-to"
              type="date"
              aria-label="To date"
              value={to}
              onChange={(event) => setTo(event.target.value)}
            />
          </div>
        </div>
        <NativeSelect
          aria-label="Filter by category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="all">All categories</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </NativeSelect>
        <div className="flex flex-wrap items-center gap-2">
          <FilterSegment
            ariaLabel="Filter by status"
            value={status}
            options={STATUS_OPTIONS}
            onChange={setStatus}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FilterSegment
            ariaLabel="Filter by direction"
            value={direction}
            options={DIRECTION_OPTIONS}
            onChange={setDirection}
          />
        </div>
        {hasActiveFilters && (
          <div className="flex items-center">
            <Button type="button" variant="ghost" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        )}
      </div>

      {/* Result count */}
      <p className="text-sm text-muted-foreground" role="status">
        {hasActiveFilters
          ? `${filtered.length} of ${transactions.length} transactions`
          : `${transactions.length} transactions`}
      </p>

      {filtered.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Search}
              title="No transactions match"
              description="Try a wider date range, another category or clear the filters."
              action={
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="space-y-4">
            <TransactionHistoryTable
              transactions={pageItems}
              accounts={MOCK_ACCOUNTS}
            />
            <Pagination
              ariaLabel="Transactions pagination"
              page={safePage}
              pageCount={pageCount}
              total={filtered.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
