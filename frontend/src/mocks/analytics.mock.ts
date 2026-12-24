/**
 * Deterministic mock data for the financial analytics module.
 *
 * Twelve months (Jan–Dec 2026) of simulated income and expenses broken down
 * by category. Monthly expense totals are NEVER hand-written: they are
 * derived by summing the category matrix in lib/analytics.ts. For Jul–Dec
 * the income figures and category sums reconcile exactly with the dashboard
 * chartData (asserted by analytics-smoke).
 *
 * All figures are fictional — no real customer data exists.
 */

export const EXPENSE_CATEGORIES = [
  "Housing",
  "Food",
  "Shopping",
  "Transport",
  "Utilities",
  "Entertainment",
  "Healthcare",
  "Other",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface AnalyticsMonth {
  /** ISO month key, e.g. "2026-07". */
  month: string;
  income: number;
  /** Expense amount per category (LKR). */
  expenses: Record<ExpenseCategory, number>;
}

export const ANALYTICS_MONTHS: AnalyticsMonth[] = [
  {
    month: "2026-01",
    income: 172000,
    expenses: {
      Housing: 32000,
      Food: 13200,
      Shopping: 7400,
      Transport: 4500,
      Utilities: 6100,
      Entertainment: 3800,
      Healthcare: 2900,
      Other: 5600,
    },
  },
  {
    month: "2026-02",
    income: 174500,
    expenses: {
      Housing: 32000,
      Food: 11500,
      Shopping: 5200,
      Transport: 3900,
      Utilities: 5400,
      Entertainment: 3200,
      Healthcare: 2300,
      Other: 3800,
    },
  },
  {
    month: "2026-03",
    income: 188000,
    expenses: {
      Housing: 32000,
      Food: 12800,
      Shopping: 8300,
      Transport: 4600,
      Utilities: 5200,
      Entertainment: 4400,
      Healthcare: 3100,
      Other: 6500,
    },
  },
  {
    month: "2026-04",
    income: 176000,
    expenses: {
      Housing: 32000,
      Food: 12100,
      Shopping: 6000,
      Transport: 4200,
      Utilities: 4800,
      Entertainment: 3500,
      Healthcare: 2700,
      Other: 4900,
    },
  },
  {
    month: "2026-05",
    income: 179500,
    expenses: {
      Housing: 32000,
      Food: 13500,
      Shopping: 7800,
      Transport: 4400,
      Utilities: 5500,
      Entertainment: 4000,
      Healthcare: 3400,
      Other: 6200,
    },
  },
  {
    month: "2026-06",
    income: 183000,
    expenses: {
      Housing: 32000,
      Food: 12400,
      Shopping: 5900,
      Transport: 4100,
      Utilities: 4700,
      Entertainment: 3600,
      Healthcare: 2600,
      Other: 4300,
    },
  },
  // ---- Jul–Dec reconcile exactly with MOCK_DASHBOARD_OVERVIEW.chartData ----
  {
    month: "2026-07",
    income: 178000,
    expenses: {
      Housing: 32000,
      Food: 12500,
      Shopping: 6800,
      Transport: 4200,
      Utilities: 5100,
      Entertainment: 3400,
      Healthcare: 2200,
      Other: 5000,
    },
  },
  {
    month: "2026-08",
    income: 182500,
    expenses: {
      Housing: 32000,
      Food: 11800,
      Shopping: 5400,
      Transport: 4000,
      Utilities: 4900,
      Entertainment: 3900,
      Healthcare: 2600,
      Other: 4300,
    },
  },
  {
    month: "2026-09",
    income: 175000,
    expenses: {
      Housing: 32000,
      Food: 13900,
      Shopping: 9600,
      Transport: 4700,
      Utilities: 5300,
      Entertainment: 4100,
      Healthcare: 3200,
      Other: 8600,
    },
  },
  {
    month: "2026-10",
    income: 190000,
    expenses: {
      Housing: 32000,
      Food: 12900,
      Shopping: 7200,
      Transport: 4300,
      Utilities: 5600,
      Entertainment: 3600,
      Healthcare: 2800,
      Other: 6200,
    },
  },
  {
    month: "2026-11",
    income: 181500,
    expenses: {
      Housing: 32000,
      Food: 12200,
      Shopping: 6100,
      Transport: 4100,
      Utilities: 5000,
      Entertainment: 3300,
      Healthcare: 2500,
      Other: 4600,
    },
  },
  {
    month: "2026-12",
    income: 185000,
    expenses: {
      Housing: 32000,
      Food: 14800,
      Shopping: 8500,
      Transport: 4400,
      Utilities: 5800,
      Entertainment: 4200,
      Healthcare: 2400,
      Other: 400,
    },
  },
];
