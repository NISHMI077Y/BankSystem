import type { ReactNode } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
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
import { formatDate, formatSignedLKR } from "@/lib/format";
import { MOCK_ACCOUNTS } from "@/mocks/accounts.mock";
import { fetchTransactionById } from "@/services/transactions.service";

const STATUS_VARIANT = {
  completed: "success",
  pending: "warning",
  failed: "destructive",
} as const;

const STATUS_LABEL = {
  completed: "Completed",
  pending: "Pending",
  failed: "Failed",
} as const;

function DetailsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading transaction"
      className="space-y-4 max-w-2xl"
    >
      <Skeleton className="h-10 w-56" />
      <Skeleton className="h-72" />
    </div>
  );
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm font-medium">{children}</dd>
    </div>
  );
}

/** Transaction details — /transactions/:transactionId */
export default function TransactionDetailsPage() {
  const { transactionId = "" } = useParams();

  const transactionQuery = useQuery({
    queryKey: ["transactions", "detail", transactionId],
    queryFn: () => fetchTransactionById(transactionId),
    retry: false,
    staleTime: 0,
    enabled: Boolean(transactionId),
  });

  const transaction = transactionQuery.data;
  const account = transaction
    ? MOCK_ACCOUNTS.find((item) => item.id === transaction.accountId)
    : undefined;

  if (transactionQuery.isPending) return <DetailsSkeleton />;

  if (transactionQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load transaction"
        message={
          transactionQuery.error instanceof Error
            ? transactionQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void transactionQuery.refetch()}
        retrying={transactionQuery.isFetching}
      />
    );
  }

  if (!transaction) {
    return (
      <div className="max-w-2xl space-y-6">
        <PageHeader
          title="Transaction"
          back={{ to: "/transactions", label: "Transactions" }}
        />
        <Card>
          <CardContent>
            <EmptyState
              icon={AlertTriangle}
              title="Transaction not found"
              description="This reference doesn't exist in the current session."
              action={
                <Button asChild>
                  <Link to="/transactions">Back to transactions</Link>
                </Button>
              }
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  const isCredit = transaction.direction === "credit";

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title="Transaction details"
        description={`Reference ${transaction.id}`}
        badge={<Badge variant="navy">Simulated</Badge>}
        back={{ to: "/transactions", label: "Transactions" }}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{transaction.description}</CardTitle>
          <CardDescription>
            Simulated record — this entry never moved real money.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-col items-center gap-2 rounded-lg border bg-background p-5 text-center">
            <span
              className={`text-2xl font-semibold tabular-nums ${
                isCredit ? "text-success" : "text-foreground"
              }`}
            >
              {formatSignedLKR(transaction.amount, transaction.direction)}
            </span>
            <Badge variant={STATUS_VARIANT[transaction.status]}>
              {STATUS_LABEL[transaction.status]}
            </Badge>
          </div>

          <dl className="divide-y divide-border">
            <DetailRow label="Reference">
              <span className="tabular-nums">{transaction.id}</span>
            </DetailRow>
            <DetailRow label="Date">{formatDate(transaction.date)}</DetailRow>
            <DetailRow label="Category">
              <Badge variant="secondary">{transaction.category}</Badge>
            </DetailRow>
            <DetailRow label="Direction">
              {isCredit ? "Credit" : "Debit"}
            </DetailRow>
            <DetailRow label="Account">
              {account ? (
                <Link
                  to={`/accounts/${account.id}`}
                  className="text-primary hover:underline"
                >
                  {account.name} · {account.maskedNumber}
                </Link>
              ) : (
                transaction.accountId
              )}
            </DetailRow>
            <DetailRow label="Status">
              <Badge variant={STATUS_VARIANT[transaction.status]}>
                {STATUS_LABEL[transaction.status]}
              </Badge>
            </DetailRow>
          </dl>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild variant="outline" size="lg">
          <Link to="/transactions">
            <ArrowLeft aria-hidden="true" />
            Back to transactions
          </Link>
        </Button>
        {account && (
          <Button asChild variant="ghost" size="lg">
            <Link to={`/accounts/${account.id}`}>View account</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
