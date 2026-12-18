import { Search } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TransactionsTable } from "@/components/transactions/TransactionsTable";
import type { Transaction } from "@/types/dashboard.types";

interface RecentTransactionsProps {
  transactions: Transaction[];
  /** True when a search query is active (drives the empty state). */
  hasQuery: boolean;
  onClearSearch?: () => void;
}

/** Recent activity card (desktop table / mobile cards) with an empty state. */
export function RecentTransactions({
  transactions,
  hasQuery,
  onClearSearch,
}: RecentTransactionsProps) {
  const isEmpty = transactions.length === 0;

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-base">Recent Transactions</CardTitle>
          <CardDescription>
            {hasQuery
              ? `${transactions.length} matching your search`
              : "Latest activity across your accounts"}
          </CardDescription>
        </div>
        <Button asChild variant="link" size="sm">
          <Link to="/dashboard/transactions">View all</Link>
        </Button>
      </CardHeader>

      <CardContent>
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
            <span
              className="rounded-full bg-muted p-3 text-muted-foreground"
              aria-hidden="true"
            >
              <Search className="h-5 w-5" />
            </span>
            <p className="text-sm font-medium">No transactions found</p>
            <p className="text-xs text-muted-foreground">
              {hasQuery
                ? "Try a different search term or category."
                : "There is no activity to show yet."}
            </p>
            {hasQuery && onClearSearch && (
              <Button variant="outline" size="sm" onClick={onClearSearch}>
                Clear search
              </Button>
            )}
          </div>
        ) : (
          <TransactionsTable transactions={transactions} />
        )}
      </CardContent>
    </Card>
  );
}
