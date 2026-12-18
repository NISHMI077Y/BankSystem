import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeftRight, FileText, Receipt } from "lucide-react";
import { AccountPageHeader } from "@/components/accounts/AccountPageHeader";
import { EmptyState } from "@/components/EmptyState";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { TransactionsTable } from "@/components/transactions/TransactionsTable";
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
import {
  fetchAccountActivity,
  fetchAccountById,
} from "@/services/accounts.service";

function DetailsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading account" className="space-y-6">
      <Skeleton className="h-40" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-64" />
        <Skeleton className="h-64 lg:col-span-2" />
      </div>
    </div>
  );
}

function AccountNotFound() {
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

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm font-medium">{children}</dd>
    </div>
  );
}

/** Account Details — /accounts/:accountId */
export default function AccountDetailsPage() {
  const { accountId = "" } = useParams();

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

  const account = accountQuery.data;
  const recentActivity = (activityQuery.data ?? []).slice(0, 5);

  if (accountQuery.isPending) return <DetailsSkeleton />;

  if (accountQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load this account"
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

  if (!account) return <AccountNotFound />;

  return (
    <div className="space-y-6">
      <AccountPageHeader
        title={account.name}
        description={`${account.type} account · ${account.maskedNumber}`}
        actions={
          <>
            <Badge variant="success">Active</Badge>
            <Badge variant="secondary">{account.type}</Badge>
          </>
        }
      />

      {/* Balance hero with quick transfer */}
      <Card className="relative overflow-hidden bg-navy-900 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-500/25 blur-2xl"
        />
        <CardContent className="relative flex flex-wrap items-end justify-between gap-6 p-6">
          <div>
            <p className="text-sm text-navy-300">Available balance</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
              {formatLKR(account.balance)}
            </p>
            <p className="mt-2 text-xs text-navy-300">
              {account.maskedNumber} · {account.type} account
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button asChild>
              <Link to="/dashboard/transfers">
                <ArrowLeftRight aria-hidden="true" />
                Quick transfer
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <Link to={`/accounts/${account.id}/activity`}>
                <Receipt aria-hidden="true" />
                Activity
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <Link to={`/accounts/${account.id}/statements`}>
                <FileText aria-hidden="true" />
                Statements
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Account information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Account information</CardTitle>
            <CardDescription>Key details for this account</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            <dl>
              <InfoRow label="Account name">{account.name}</InfoRow>
              <InfoRow label="Account type">{account.type}</InfoRow>
              <InfoRow label="Account number">
                <span className="tabular-nums">{account.maskedNumber}</span>
              </InfoRow>
              <InfoRow label="Status">
                <Badge variant="success">Active</Badge>
              </InfoRow>
              <InfoRow label="Available balance">
                <span className="tabular-nums">
                  {formatLKR(account.balance)}
                </span>
              </InfoRow>
              <InfoRow label="Statements">Monthly</InfoRow>
            </dl>
          </CardContent>
        </Card>

        {/* Recent account activity */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base">Recent activity</CardTitle>
              <CardDescription>
                Latest transactions on this account
              </CardDescription>
            </div>
            <Button asChild variant="link" size="sm">
              <Link to={`/accounts/${account.id}/activity`}>View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {activityQuery.isPending ? (
              <div
                aria-busy="true"
                aria-label="Loading activity"
                className="space-y-3"
              >
                {Array.from({ length: 4 }, (_, index) => (
                  <Skeleton key={index} className="h-12" />
                ))}
              </div>
            ) : recentActivity.length === 0 ? (
              <EmptyState
                icon={Receipt}
                title="No activity yet"
                description="This account has no transactions to show."
              />
            ) : (
              <TransactionsTable transactions={recentActivity} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
