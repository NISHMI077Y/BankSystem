/**
 * Pure, deterministic calculations for the financial analytics module.
 * Every figure is derived from the mock monthly dataset by summation —
 * no values are hand-written or inferred.
 */

import { EXPENSE_CATEGORIES } from "@/mocks/analytics.mock";
import type {
  AnalyticsMonth,
  ExpenseCategory,
} from "@/mocks/analytics.mock";

/** Inclusive month range using ISO month keys ("2026-07"). */
export interface MonthRange {
  from: string;
  to: string;
}

export interface SummaryTotals {
  income: number;
  expenses: number;
  net: number;
  /** Net / income × 100, rounded to 1 decimal (0 when income is 0). */
  savingsRate: number;
}

export interface TrendPoint {
  /** ISO month key. */
  key: string;
  /** Short axis label, e.g. "Jul". */
  label: string;
  income: number;
  expenses: number;
}

export interface CategoryTotal {
  category: ExpenseCategory;
  amount: number;
  /** Share of total expenses, rounded to 1 decimal. */
  percent: number;
}

export interface MonthOverMonth {
  previousLabel: string;
  latestLabel: string;
  previousExpenses: number;
  latestExpenses: number;
  /** latest − previous (can be negative). */
  delta: number;
  /** Change vs previous month, rounded to 1 decimal (can be negative). */
  percent: number;
}

export interface Insight {
  id: "top-category" | "monthly-change" | "savings" | "budget";
  title: string;
  detail: string;
}

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** "2026-07" → "Jul" (all mock data shares one year). */
export function monthLabel(monthKey: string): string {
  const monthIndex = Number(monthKey.slice(5, 7)) - 1;
  return MONTH_SHORT[monthIndex] ?? monthKey;
}

/** "2026-07" → "Jul 2026". */
export function monthLongLabel(monthKey: string): string {
  return `${monthLabel(monthKey)} ${monthKey.slice(0, 4)}`;
}

/** Months whose key falls inside the inclusive range (sorted ascending). */
export function filterMonths(
  months: AnalyticsMonth[],
  range: MonthRange,
): AnalyticsMonth[] {
  return months
    .filter((entry) => entry.month >= range.from && entry.month <= range.to)
    .sort((a, b) => a.month.localeCompare(b.month));
}

/** Sum of a month's category expenses (the single source for totals). */
export function monthExpenses(month: AnalyticsMonth): number {
  return EXPENSE_CATEGORIES.reduce(
    (sum, category) => sum + month.expenses[category],
    0,
  );
}

/** Income, expenses, net savings and savings rate for a set of months. */
export function summarize(months: AnalyticsMonth[]): SummaryTotals {
  const income = months.reduce((sum, month) => sum + month.income, 0);
  const expenses = months.reduce((sum, month) => sum + monthExpenses(month), 0);
  const net = income - expenses;
  const savingsRate = income > 0 ? Math.round((net / income) * 1000) / 10 : 0;
  return { income, expenses, net, savingsRate };
}

/** Monthly income/expense series for the line chart (ascending). */
export function trendSeries(months: AnalyticsMonth[]): TrendPoint[] {
  return months.map((month) => ({
    key: month.month,
    label: monthLabel(month.month),
    income: month.income,
    expenses: monthExpenses(month),
  }));
}

/** Per-category totals with share of expenses, sorted by amount desc. */
export function categoryTotals(months: AnalyticsMonth[]): CategoryTotal[] {
  const totals = EXPENSE_CATEGORIES.map((category) => ({
    category,
    amount: months.reduce(
      (sum, month) => sum + month.expenses[category],
      0,
    ),
  }));
  const grandTotal = totals.reduce((sum, entry) => sum + entry.amount, 0);
  return totals
    .filter((entry) => entry.amount > 0)
    .map((entry) => ({
      ...entry,
      percent:
        grandTotal > 0
          ? Math.round((entry.amount / grandTotal) * 1000) / 10
          : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

/** Latest vs previous month inside the range (needs ≥ 2 months). */
export function monthOverMonth(
  months: AnalyticsMonth[],
): MonthOverMonth | null {
  if (months.length < 2) return null;
  const latest = months[months.length - 1];
  const previous = months[months.length - 2];
  const latestExpenses = monthExpenses(latest);
  const previousExpenses = monthExpenses(previous);
  const delta = latestExpenses - previousExpenses;
  const percent =
    previousExpenses > 0
      ? Math.round((delta / previousExpenses) * 1000) / 10
      : 0;
  return {
    previousLabel: monthLongLabel(previous.month),
    latestLabel: monthLongLabel(latest.month),
    previousExpenses,
    latestExpenses,
    delta,
    percent,
  };
}

/** Monthly savings rates for a range: [{ month, rate }]. */
export function monthlySavingsRates(
  months: AnalyticsMonth[],
): { month: string; rate: number }[] {
  return months.map((month) => {
    const expenses = monthExpenses(month);
    const rate =
      month.income > 0
        ? Math.round(((month.income - expenses) / month.income) * 1000) / 10
        : 0;
    return { month: month.month, rate };
  });
}

/**
 * Rule-based financial insights. Every sentence is computed from the data —
 * nothing is generated or embellished.
 */
export function buildInsights(months: AnalyticsMonth[]): Insight[] {
  if (months.length === 0) return [];

  const summary = summarize(months);
  const totals = categoryTotals(months);
  const insights: Insight[] = [];

  // 1. Highest spending category
  const top = totals[0];
  if (top) {
    insights.push({
      id: "top-category",
      title: `Highest spending: ${top.category}`,
      detail: `${top.category} accounts for ${top.percent}% of spending in this period (LKR ${top.amount.toLocaleString("en-US")}).`,
    });
  }

  // 2. Month-over-month spending change
  const mom = monthOverMonth(months);
  if (mom) {
    const direction = mom.delta >= 0 ? "rose" : "fell";
    insights.push({
      id: "monthly-change",
      title: "Monthly spending change",
      detail: `Expenses ${direction} ${Math.abs(mom.percent)}% in ${mom.latestLabel} vs ${mom.previousLabel} (${mom.delta >= 0 ? "+" : "−"}LKR ${Math.abs(mom.delta).toLocaleString("en-US")}).`,
    });
  } else {
    insights.push({
      id: "monthly-change",
      title: "Monthly spending change",
      detail: "Not enough months in this range for a month-over-month comparison.",
    });
  }

  // 3. Savings performance
  const rates = monthlySavingsRates(months);
  const averageRate =
    Math.round(
      (rates.reduce((sum, entry) => sum + entry.rate, 0) / rates.length) * 10,
    ) / 10;
  const best = rates.reduce((strongest, entry) =>
    entry.rate > strongest.rate ? entry : strongest,
  );
  insights.push({
    id: "savings",
    title: "Savings performance",
    detail:
      rates.length > 1
        ? `Saved an average of ${averageRate}% of income; ${monthLongLabel(best.month)} was strongest at ${best.rate}%.`
        : `Saved ${rates[0].rate}% of income this month.`,
  });

  // 4. Budget recommendation (rule-based, computed from the data)
  const rules: string[] = [];
  if (top && top.percent >= 30) {
    const monthlyAverage = Math.round(top.amount / months.length);
    const suggestedCap = Math.round((monthlyAverage * 0.9) / 500) * 500;
    rules.push(
      `${top.category} averages LKR ${monthlyAverage.toLocaleString("en-US")} per month — a cap near LKR ${suggestedCap.toLocaleString("en-US")} would keep it in check.`,
    );
  }
  const twentyPercentTarget = Math.round(summary.income * 0.2);
  if (summary.savingsRate < 20 && summary.net < twentyPercentTarget) {
    const gap = twentyPercentTarget - summary.net;
    rules.push(
      `Reaching a 20% savings rate would mean about LKR ${gap.toLocaleString("en-US")} more saved over this period.`,
    );
  } else {
    rules.push(
      `Savings rate of ${summary.savingsRate}% meets the 20% guide — maintain the current plan.`,
    );
  }
  insights.push({
    id: "budget",
    title: "Budget recommendation",
    detail: rules.join(" "),
  });

  return insights;
}
