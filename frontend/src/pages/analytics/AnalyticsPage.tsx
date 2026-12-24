import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Percent, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { CategoryBreakdown } from "@/components/analytics/CategoryBreakdown";
import { InsightsList } from "@/components/analytics/InsightsList";
import { MetricCard } from "@/components/analytics/MetricCard";
import { SpendingDonut } from "@/components/analytics/SpendingDonut";
import { TrendChart } from "@/components/analytics/TrendChart";
import { EmptyState } from "@/components/EmptyState";
import {
  FilterSegment,
  type FilterOption,
} from "@/components/FilterSegment";
import { PageHeader } from "@/components/PageHeader";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  buildInsights,
  categoryTotals,
  filterMonths,
  monthLongLabel,
  summarize,
  trendSeries,
  type MonthRange,
} from "@/lib/analytics";
import { formatLKR } from "@/lib/format";
import { fetchAnalyticsMonths } from "@/services/analytics.service";
import type { AnalyticsMonth } from "@/mocks/analytics.mock";

type PeriodValue = "6" | "12" | "custom";

const PERIOD_OPTIONS: FilterOption<PeriodValue>[] = [
  { value: "6", label: "Last 6 months" },
  { value: "12", label: "Last 12 months" },
];

function PageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading analytics"
      className="space-y-6"
    >
      <Skeleton className="h-12" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-32" />
        ))}
      </div>
      <Skeleton className="h-80" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
    </div>
  );
}

/** Which quick preset (if any) the current range matches. */
function detectPreset(
  allMonths: AnalyticsMonth[],
  range: MonthRange,
): PeriodValue {
  const count = allMonths.length;
  if (count === 0) return "custom";
  const last = allMonths[count - 1].month;
  if (range.to !== last) return "custom";
  if (range.from === allMonths[Math.max(0, count - 6)].month) return "6";
  if (range.from === allMonths[0].month && count >= 12) return "12";
  return "custom";
}

/** Equal-length window of months immediately before the selection. */
function previousPeriod(
  allMonths: AnalyticsMonth[],
  selected: AnalyticsMonth[],
): AnalyticsMonth[] {
  if (selected.length === 0) return [];
  const startIdx = allMonths.findIndex(
    (month) => month.month === selected[0].month,
  );
  if (startIdx <= 0) return [];
  const prevStart = Math.max(0, startIdx - selected.length);
  return allMonths.slice(prevStart, startIdx);
}

function pctChange(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

function signed(value: number, suffix: string): string {
  return `${value >= 0 ? "+" : ""}${value}${suffix}`;
}

/** Financial analytics — /analytics */
export default function AnalyticsPage() {
  const monthsQuery = useQuery({
    queryKey: ["analytics", "months"],
    queryFn: fetchAnalyticsMonths,
    retry: false,
    staleTime: 60_000,
  });

  const allMonths = monthsQuery.data ?? [];
  const [range, setRange] = useState<MonthRange>({
    from: "2026-07",
    to: "2026-12",
  });

  const months = useMemo(
    () => filterMonths(allMonths, range),
    [allMonths, range],
  );
  const summary = useMemo(() => summarize(months), [months]);
  const points = useMemo(() => trendSeries(months), [months]);
  const totals = useMemo(() => categoryTotals(months), [months]);
  const insights = useMemo(() => buildInsights(months), [months]);
  const previous = useMemo(
    () => previousPeriod(allMonths, months),
    [allMonths, months],
  );
  const previousSummary = useMemo(() => summarize(previous), [previous]);

  const rangeLabel =
    months.length > 0
      ? `${monthLongLabel(months[0].month)} – ${monthLongLabel(months[months.length - 1].month)}`
      : `${monthLongLabel(range.from)} – ${monthLongLabel(range.to)}`;

  const preset = detectPreset(allMonths, range);

  function applyPreset(count: 6 | 12) {
    if (allMonths.length === 0) return;
    const fromIndex = Math.max(0, allMonths.length - count);
    setRange({
      from: allMonths[fromIndex].month,
      to: allMonths[allMonths.length - 1].month,
    });
  }

  function setFrom(from: string) {
    setRange((current) => ({
      from,
      to: from > current.to ? from : current.to,
    }));
  }

  function setTo(to: string) {
    setRange((current) => ({
      from: to < current.from ? to : current.from,
      to,
    }));
  }

  if (monthsQuery.isPending) return <PageSkeleton />;

  if (monthsQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load analytics"
        message={
          monthsQuery.error instanceof Error
            ? monthsQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void monthsQuery.refetch()}
        retrying={monthsQuery.isFetching}
      />
    );
  }

  const firstMonth = allMonths[0]?.month ?? "";
  const lastMonth = allMonths[allMonths.length - 1]?.month ?? "";

  // Metric-card comparisons vs the previous equal-length period.
  const incomeChange = pctChange(summary.income, previousSummary.income);
  const expenseChange = pctChange(summary.expenses, previousSummary.expenses);
  const netChange = pctChange(summary.net, previousSummary.net);
  const rateDelta =
    previous.length > 0
      ? Math.round((summary.savingsRate - previousSummary.savingsRate) * 10) /
        10
      : null;

  const noPrior = previous.length === 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial analytics"
        description="Deterministic insights calculated from twelve months of simulated transactions — no generated advice."
        badge={<Badge variant="navy">Simulated</Badge>}
      />

      {/* Date range filters */}
      <Card>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <FilterSegment
              ariaLabel="Analytics period"
              value={preset}
              options={PERIOD_OPTIONS}
              onChange={(value) => {
                if (value === "6") applyPreset(6);
                else if (value === "12") applyPreset(12);
              }}
            />
            <div>
              <label
                htmlFor="analytics-from"
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                From
              </label>
              <Input
                id="analytics-from"
                type="month"
                value={range.from}
                min={firstMonth}
                max={lastMonth}
                onChange={(event) => setFrom(event.target.value)}
                className="w-40"
              />
            </div>
            <div>
              <label
                htmlFor="analytics-to"
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                To
              </label>
              <Input
                id="analytics-to"
                type="month"
                value={range.to}
                min={firstMonth}
                max={lastMonth}
                onChange={(event) => setTo(event.target.value)}
                className="w-40"
              />
            </div>
            <p
              className="pb-2.5 text-sm font-medium text-muted-foreground tabular-nums"
              aria-live="polite"
            >
              {rangeLabel}
            </p>
          </div>
        </CardContent>
      </Card>

      {months.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={BarChart3}
              title="No data in this range"
              description="The selected period has no simulated transactions. Adjust the date range or pick a preset."
            />
          </CardContent>
        </Card>
      ) : (
        <>
          {/* 1. Financial summary */}
          <section
            aria-label="Financial summary"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <MetricCard
              label="Total income"
              value={formatLKR(summary.income)}
              changeLabel={
                noPrior
                  ? "No prior period"
                  : `${signed(incomeChange ?? 0, "%")} vs prior period`
              }
              tone={
                noPrior || incomeChange === null
                  ? "neutral"
                  : incomeChange >= 0
                    ? "positive"
                    : "negative"
              }
              icon={TrendingUp}
            />
            <MetricCard
              label="Total expenses"
              value={formatLKR(summary.expenses)}
              changeLabel={
                noPrior
                  ? "No prior period"
                  : `${signed(expenseChange ?? 0, "%")} vs prior period`
              }
              tone={
                noPrior || expenseChange === null
                  ? "neutral"
                  : expenseChange <= 0
                    ? "positive"
                    : "negative"
              }
              icon={TrendingDown}
            />
            <MetricCard
              label="Net savings"
              value={formatLKR(summary.net)}
              changeLabel={
                noPrior
                  ? "No prior period"
                  : `${signed(netChange ?? 0, "%")} vs prior period`
              }
              tone={
                noPrior || netChange === null
                  ? "neutral"
                  : netChange >= 0
                    ? "positive"
                    : "negative"
              }
              icon={Wallet}
            />
            <MetricCard
              label="Savings rate"
              value={`${summary.savingsRate}%`}
              changeLabel={
                noPrior
                  ? "No prior period"
                  : `${signed(rateDelta ?? 0, " pts")} vs prior period`
              }
              tone={
                noPrior || rateDelta === null
                  ? "neutral"
                  : rateDelta >= 0
                    ? "positive"
                    : "negative"
              }
              icon={Percent}
            />
          </section>

          {/* 2. Income and expense trends */}
          <TrendChart points={points} rangeLabel={rangeLabel} />

          {/* 3 + 4. Spending by category and expense breakdown */}
          <div className="grid gap-6 lg:grid-cols-2">
            <SpendingDonut totals={totals} rangeLabel={rangeLabel} />
            <CategoryBreakdown totals={totals} rangeLabel={rangeLabel} />
          </div>

          {/* 5. Financial insights */}
          <InsightsList insights={insights} />
        </>
      )}
    </div>
  );
}
