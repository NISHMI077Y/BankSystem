import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FileText } from "lucide-react";
import { AccountPageHeader } from "@/components/accounts/AccountPageHeader";
import { StatementPreview } from "@/components/accounts/StatementPreview";
import { EmptyState } from "@/components/EmptyState";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatLKR } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  fetchAccountActivity,
  fetchAccountById,
  fetchAccountStatements,
} from "@/services/accounts.service";
import type { Statement } from "@/types/accounts.types";

function StatementsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading statements" className="space-y-6">
      <Skeleton className="h-24" />
      <div className="grid gap-6 lg:grid-cols-5">
        <Skeleton className="h-96 lg:col-span-2" />
        <Skeleton className="h-96 lg:col-span-3" />
      </div>
    </div>
  );
}

function StatementListItem({
  statement,
  selected,
  onSelect,
}: {
  statement: Statement;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className={cn(
          "flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
          selected
            ? "border-primary bg-accent"
            : "border-border bg-card hover:bg-muted",
        )}
      >
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">
            {statement.period}
          </span>
          <span className="block text-xs tabular-nums text-muted-foreground">
            Closing {formatLKR(statement.closingBalance)} ·{" "}
            {statement.transactionCount} entries
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <Badge
            variant={statement.status === "available" ? "success" : "warning"}
          >
            {statement.status === "available" ? "Available" : "Processing"}
          </Badge>
        </span>
      </button>
    </li>
  );
}

/** Account Statements — /accounts/:accountId/statements */
export default function AccountStatementsPage() {
  const { accountId = "" } = useParams();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const accountQuery = useQuery({
    queryKey: ["accounts", "detail", accountId],
    queryFn: () => fetchAccountById(accountId),
    retry: false,
    staleTime: 30_000,
  });

  const statementsQuery = useQuery({
    queryKey: ["accounts", "statements", accountId],
    queryFn: () => fetchAccountStatements(accountId),
    retry: false,
    staleTime: 30_000,
    enabled: Boolean(accountId),
  });

  const activityQuery = useQuery({
    queryKey: ["accounts", "activity", accountId],
    queryFn: () => fetchAccountActivity(accountId),
    retry: false,
    staleTime: 30_000,
    enabled: Boolean(accountId),
  });

  const statements = useMemo(
    () => statementsQuery.data ?? [],
    [statementsQuery.data],
  );

  // Default to the newest AVAILABLE statement (December is still processing).
  useEffect(() => {
    if (statements.length === 0) return;
    setSelectedId((current) => {
      if (current && statements.some((statement) => statement.id === current)) {
        return current;
      }
      return (
        statements.find((statement) => statement.status === "available")
          ?.id ?? statements[0].id
      );
    });
  }, [statements]);

  const selected =
    statements.find((statement) => statement.id === selectedId) ?? null;

  const account = accountQuery.data;

  if (accountQuery.isPending || statementsQuery.isPending) {
    return <StatementsSkeleton />;
  }

  if (accountQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load statements"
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
          icon={FileText}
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

  if (statementsQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load statements"
        message={
          statementsQuery.error instanceof Error
            ? statementsQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void statementsQuery.refetch()}
        retrying={statementsQuery.isFetching}
      />
    );
  }

  return (
    <div className="space-y-6">
      <AccountPageHeader
        title="Account Statements"
        description={`${account.name} · ${account.maskedNumber} · Monthly statements`}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to={`/accounts/${account.id}`}>Account details</Link>
          </Button>
        }
      />

      {statements.length === 0 ? (
        <div className="rounded-xl border bg-card shadow-xs">
          <EmptyState
            icon={FileText}
            title="No statements yet"
            description="Statements appear here once your first statement period closes."
          />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Monthly selection */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Monthly statements</CardTitle>
              <CardDescription>
                Select a period to preview and download
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5">
                {statements.map((statement) => (
                  <StatementListItem
                    key={statement.id}
                    statement={statement}
                    selected={statement.id === selectedId}
                    onSelect={() => setSelectedId(statement.id)}
                  />
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Preview */}
          <div className="lg:col-span-3">
            {selected && account ? (
              <StatementPreview
                account={account}
                statement={selected}
                entries={activityQuery.data ?? []}
              />
            ) : (
              <Card>
                <CardContent>
                  <EmptyState
                    icon={FileText}
                    title="Select a statement"
                    description="Choose a month on the left to preview the statement."
                  />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
