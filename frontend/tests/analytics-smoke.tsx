import "../tests/setup-dom.ts";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "@/App";
import { MOCK_DASHBOARD_OVERVIEW } from "@/mocks/dashboard.mock";
import { ANALYTICS_MONTHS } from "@/mocks/analytics.mock";
import {
  buildInsights,
  categoryTotals,
  filterMonths,
  monthOverMonth,
  monthExpenses,
  monthlySavingsRates,
  summarize,
  trendSeries,
} from "@/lib/analytics";
import { formatLKR } from "@/lib/format";

// Globals installed by setup-dom.ts (runs before React loads).
const win = (globalThis as unknown as { window: Window }).window;
const doc = (globalThis as unknown as { document: Document }).document;

Object.defineProperty(win, "innerWidth", { configurable: true, value: 1280 });
Object.defineProperty(win, "innerHeight", { configurable: true, value: 800 });
win.scrollTo = () => {};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(
  predicate: () => boolean,
  message: string,
  timeoutMs = 4000,
) {
  const start = performance.now();
  while (!predicate()) {
    if (performance.now() - start > timeoutMs) {
      throw new Error(`waitFor failed: ${message}`);
    }
    await sleep(25);
  }
}

function query(selector: string): HTMLElement | null {
  return doc.querySelector(selector) as HTMLElement | null;
}

function queryAll(selector: string): HTMLElement[] {
  return Array.from(doc.querySelectorAll(selector)) as HTMLElement[];
}

function findButton(text: string): HTMLButtonElement | null {
  return queryAll("button").find(
    (button) => button.textContent?.trim() === text,
  ) as HTMLButtonElement | null;
}

function includes(text: string): boolean {
  return doc.body.textContent?.includes(text) ?? false;
}

async function clickAndSettle(
  element: HTMLElement | null,
  settleMs = 0,
): Promise<boolean> {
  if (!element) return false;
  await act(async () => {
    element.click();
    if (settleMs > 0) await sleep(settleMs);
  });
  return true;
}

function setInputValue(selector: string, value: string, label: string) {
  const input = query<HTMLInputElement>(selector);
  if (!input) throw new Error(`${label} input not found`);
  const setter = Object.getOwnPropertyDescriptor(
    win.HTMLInputElement.prototype,
    "value",
  )!.set!;
  act(() => {
    setter.call(input, value);
    input.dispatchEvent(new win.Event("input", { bubbles: true }));
  });
}

function pressedPeriods(): string[] {
  const group = query('[aria-label="Analytics period"]');
  if (!group) return [];
  return Array.from(group.querySelectorAll('button[aria-pressed="true"]')).map(
    (button) => button.textContent?.trim() ?? "",
  );
}

function trendTableRows(): number {
  const table = queryAll("table.sr-only").find((item) =>
    (item.textContent ?? "").includes("Monthly income and expenses"),
  );
  return table?.querySelectorAll("tbody tr").length ?? 0;
}

const results: Array<{ name: string; passed: boolean; error?: string }> = [];
function ok(passed: boolean, name: string, error?: unknown) {
  results.push({
    name,
    passed,
    error: passed ? undefined : String(error ?? ""),
  });
}

let root: Root | null = null;

async function renderApp(initialPath: string) {
  win.history.pushState({}, "", initialPath);
  await act(async () => {
    root?.unmount();
    doc.body.innerHTML = "";
    const container = doc.createElement("div");
    doc.body.appendChild(container);
    root = createRoot(container);
    root.render(<App />);
    await sleep(50);
  });
}

/* ===================== Part A: pure calculations ===================== */

function runCalculationChecks() {
  const julyToDec = filterMonths(ANALYTICS_MONTHS, {
    from: "2026-07",
    to: "2026-12",
  });
  ok(julyToDec.length === 6, "range Jul–Dec selects six months");

  // Reconciliation anchor: analytics data matches the dashboard chartData.
  const chart = MOCK_DASHBOARD_OVERVIEW.chartData;
  const chartIncome = chart.reduce((sum, point) => sum + point.income, 0);
  const chartExpenses = chart.reduce((sum, point) => sum + point.expenses, 0);
  const sixMonth = summarize(julyToDec);
  ok(
    sixMonth.income === chartIncome && sixMonth.income === 1092000,
    `six-month income reconciles with dashboard chart (${sixMonth.income})`,
  );
  ok(
    sixMonth.expenses === chartExpenses && sixMonth.expenses === 438400,
    `six-month expenses reconcile with dashboard chart (${sixMonth.expenses})`,
  );

  // Hardcoded anchors for the default view.
  ok(sixMonth.net === 653600, `six-month net savings (${sixMonth.net})`);
  ok(sixMonth.savingsRate === 59.9, `six-month savings rate (${sixMonth.savingsRate}%)`);

  // Twelve-month summary (independent recomputation + anchor).
  const twelve = summarize(ANALYTICS_MONTHS);
  const manualIncome = ANALYTICS_MONTHS.reduce((s, m) => s + m.income, 0);
  const manualExpenses = ANALYTICS_MONTHS.reduce(
    (s, m) => s + monthExpenses(m),
    0,
  );
  ok(
    twelve.income === manualIncome && twelve.income === 2165000,
    `twelve-month income sums to ${twelve.income}`,
  );
  ok(
    twelve.expenses === manualExpenses && twelve.expenses === 874700,
    `twelve-month expenses sum to ${twelve.expenses}`,
  );
  ok(
    twelve.net === twelve.income - twelve.expenses && twelve.net === 1290300,
    `twelve-month net savings (${twelve.net})`,
  );
  ok(twelve.savingsRate === 59.6, `twelve-month savings rate (${twelve.savingsRate}%)`);

  // Category totals.
  const totals = categoryTotals(julyToDec);
  const totalSum = totals.reduce((sum, entry) => sum + entry.amount, 0);
  ok(totalSum === 438400, `category totals sum to expenses (${totalSum})`);
  ok(
    totals[0]?.category === "Housing" && totals[0].amount === 192000,
    `highest category is Housing (${totals[0]?.amount})`,
  );
  ok(
    totals[0]?.percent === 43.8,
    `Housing share is 43.8% (${totals[0]?.percent}%)`,
  );
  const sorted = totals.every(
    (entry, index) => index === 0 || totals[index - 1].amount >= entry.amount,
  );
  ok(sorted, "category totals are sorted by amount desc");
  const percentSum = Math.round(totals.reduce((s, e) => s + e.percent, 0) * 10) / 10;
  ok(
    Math.abs(percentSum - 100) <= 0.5,
    `category percentages total ~100% (${percentSum}%)`,
  );

  // Month-over-month (Dec vs Nov).
  const mom = monthOverMonth(ANALYTICS_MONTHS);
  ok(
    mom?.delta === 2700 && mom.percent === 3.9,
    `month-over-month Dec vs Nov (${mom?.delta}, ${mom?.percent}%)`,
  );
  ok(
    mom?.latestLabel === "Dec 2026" && mom.previousLabel === "Nov 2026",
    "month-over-month labels",
  );

  // Monthly savings rate spot-check (Jul is exactly 60%).
  const rates = monthlySavingsRates(julyToDec);
  ok(
    rates[0]?.month === "2026-07" && rates[0].rate === 60,
    `July savings rate is ${rates[0]?.rate}%`,
  );

  // Trend series.
  const series = trendSeries(julyToDec);
  ok(
    series.length === 6 && series[0].label === "Jul" && series[5].label === "Dec",
    "trend series has six labelled points",
  );

  // Insights are computed (highest category + budget rules).
  const insights = buildInsights(ANALYTICS_MONTHS);
  ok(insights.length === 4, `four insights generated (${insights.length})`);
  ok(
    insights[0].id === "top-category" &&
      insights[0].title.includes("Housing"),
    "top-category insight names Housing",
  );
  ok(
    insights[1].detail.includes("rose 3.9%") &&
      insights[1].detail.includes("+LKR 2,700"),
    "monthly-change insight carries the computed delta",
  );
  const twelveRates = monthlySavingsRates(ANALYTICS_MONTHS);
  const meanRate =
    Math.round(
      (twelveRates.reduce((sum, entry) => sum + entry.rate, 0) /
        twelveRates.length) *
        10,
    ) / 10;
  ok(
    insights[2].detail.includes(`${meanRate}%`),
    `savings insight shows the average rate (${meanRate}%)`,
  );
  ok(
    insights[3].detail.includes("LKR 29,000") &&
      insights[3].detail.includes("meets the 20% guide"),
    "budget insight carries the computed cap and savings rule",
  );
}

/* ======================= Part B: screen checks ======================= */

async function main() {
  try {
    runCalculationChecks();

    // ------------------------------------------------------ navigation
    await renderApp("/dashboard");
    await waitFor(
      () =>
        !!doc.querySelector('nav[aria-label="Primary"] a[href="/analytics"]'),
      "sidebar shows the Financial Analytics link",
    );
    ok(true, "sidebar shows the Financial Analytics link");
    ok(
      await clickAndSettle(
        doc.querySelector(
          'nav[aria-label="Primary"] a[href="/analytics"]',
        ) as HTMLElement,
        700,
      ),
      "sidebar analytics link is clickable",
    );
    await waitFor(
      () =>
        win.location.pathname === "/analytics" &&
        includes("Financial analytics"),
      "sidebar link opens the analytics screen",
    );
    ok(true, "sidebar link opens the analytics screen");

    // Mobile drawer (responsive nav)
    await clickAndSettle(
      query<HTMLButtonElement>('button[aria-label="Open navigation menu"]'),
      200,
    );
    await waitFor(
      () => !!doc.querySelector('[role="dialog"]'),
      "mobile navigation drawer opens",
    );
    ok(
      !!doc.querySelector('[role="dialog"] a[href="/analytics"]'),
      "mobile drawer contains the analytics link (responsive)",
    );
    await clickAndSettle(
      query<HTMLButtonElement>('button[aria-label="Close navigation menu"]'),
      200,
    );

    // ------------------------------------------------ default 6M view
    await waitFor(
      () => includes("Total income") && !!query(".recharts-wrapper"),
      "summary cards and charts render",
    );
    ok(true, "summary cards and charts render");
    ok(includes("Simulated"), "screen is labeled simulated");

    const fromInput = query<HTMLInputElement>("#analytics-from");
    const toInput = query<HTMLInputElement>("#analytics-to");
    ok(
      fromInput?.value === "2026-07" && toInput?.value === "2026-12",
      "default range is the last six months",
    );
    ok(
      includes("Jul 2026 – Dec 2026"),
      "range label shows the selected period",
    );
    ok(
      pressedPeriods().includes("Last 6 months"),
      "6-month preset is pressed by default",
    );

    // KPI values (default range)
    ok(includes("LKR 1,092,000.00"), "total income card shows 1,092,000");
    ok(includes("LKR 438,400.00"), "total expenses card shows 438,400");
    ok(includes("LKR 653,600.00"), "net savings card shows 653,600");
    ok(includes("59.9%"), "savings rate card shows 59.9%");
    ok(
      includes("+1.8% vs prior period"),
      "income change vs prior period is computed",
    );
    ok(
      includes("+0.5% vs prior period"),
      "expense change vs prior period is computed",
    );

    // Chart rendering
    await waitFor(
      () => queryAll(".recharts-wrapper").length >= 2,
      "line chart and donut both render",
    );
    ok(true, "line chart and donut both render");
    ok(
      queryAll(".recharts-line-curve").length === 2,
      `income and expense lines are drawn (${queryAll(".recharts-line-curve").length})`,
    );
    ok(
      trendTableRows() === 6,
      `trend screen-reader table has six rows (${trendTableRows()})`,
    );

    // Donut legend + breakdown
    const legendItems = queryAll(
      'ul li span.text-muted-foreground',
    ).map((span) => span.textContent?.trim());
    ok(
      legendItems.includes("Housing") &&
        legendItems.includes("Food") &&
        legendItems.includes("Healthcare"),
      "donut legend lists the categories",
    );
    ok(includes("43.8%"), "donut legend shows the Housing share");

    const progressbars = queryAll('[role="progressbar"]');
    ok(
      progressbars.length === 8,
      `breakdown shows a progress bar per category (${progressbars.length})`,
    );
    ok(
      progressbars[0]?.getAttribute("aria-valuenow") === "43.8",
      "first progress bar reports the computed share",
    );
    ok(
      includes("LKR 192,000.00"),
      "breakdown shows the Housing total",
    );
    ok(
      includes("Expense breakdown"),
      "expense breakdown section renders",
    );

    // Insights
    ok(includes("Highest spending: Housing"), "insight: highest category");
    ok(includes("Monthly spending change"), "insight: monthly change");
    ok(
      includes("Expenses rose 3.9% in Dec 2026 vs Nov 2026 (+LKR 2,700)"),
      "insight: computed month-over-month sentence",
    );
    ok(includes("Savings performance"), "insight: savings performance");
    ok(includes("Budget recommendation"), "insight: budget recommendation");
    ok(
      includes("a cap near LKR 29,000"),
      "insight: computed budget cap",
    );

    // Responsive summary grid
    ok(
      (query('section[aria-label="Financial summary"]')?.className ?? "").includes(
        "xl:grid-cols-4",
      ),
      "summary uses responsive grid classes",
    );

    // ---------------------------------------------------- 12-month preset
    ok(
      await clickAndSettle(findButton("Last 12 months"), 300),
      "12-month preset is clickable",
    );
    await waitFor(
      () => includes("LKR 2,165,000.00"),
      "12-month preset updates total income",
    );
    ok(true, "12-month preset updates the summary");
    ok(
      fromInput?.value === "2026-01" && toInput?.value === "2026-12",
      "12-month preset moves the from month",
    );
    ok(
      includes("Jan 2026 – Dec 2026"),
      "range label follows the preset",
    );
    ok(
      pressedPeriods().includes("Last 12 months"),
      "12-month preset is pressed",
    );
    ok(includes("LKR 874,700.00"), "12-month expenses card updates");
    ok(includes("59.6%"), "12-month savings rate updates");
    await waitFor(
      () => trendTableRows() === 12,
      "trend table grows to twelve rows",
    );
    ok(true, "trend table grows to twelve rows");

    // ------------------------------------------------------ custom range
    setInputValue("#analytics-from", "2026-03", "from month");
    setInputValue("#analytics-to", "2026-05", "to month");
    await waitFor(
      () => includes("Mar 2026 – May 2026"),
      "custom range label updates",
    );
    ok(true, "custom date range applies");
    ok(
      pressedPeriods().length === 0,
      "neither preset stays pressed for a custom range",
    );
    ok(
      includes("LKR 543,500.00"),
      "custom range recomputes total income (Mar+Apr+May)",
    );
    await waitFor(
      () => trendTableRows() === 3,
      "trend table follows the custom range",
    );
    ok(true, "trend table follows the custom range");

    // Range outside the data → empty state
    setInputValue("#analytics-from", "2027-01", "from month");
    await waitFor(
      () => includes("No data in this range"),
      "out-of-range selection shows the empty state",
    );
    ok(true, "out-of-range selection shows a helpful empty state");

    // Recover via preset
    ok(
      await clickAndSettle(findButton("Last 6 months"), 300),
      "preset recovers from the empty state",
    );
    await waitFor(
      () => includes("LKR 1,092,000.00"),
      "preset restores the six-month summary",
    );
    ok(true, "preset restores the six-month summary");

    // ------------------------------------------------------ legacy route
    await renderApp("/dashboard/analytics");
    await waitFor(
      () =>
        win.location.pathname === "/analytics" &&
        includes("Financial analytics"),
      "/dashboard/analytics redirects to /analytics",
    );
    ok(true, "legacy route redirects to the analytics screen");

    // ------------------------------------------------------------- summary
    const passed = results.filter((result) => result.passed).length;
    const failed = results.length - passed;
    console.log("\nAnalytics smoke tests\n");
    for (const result of results) {
      if (result.passed) {
        console.log(`  ✓ ${result.name}`);
      } else {
        console.log(`  ✗ ${result.name} — ${result.error}`);
      }
    }
    console.log(`\n${passed}/${results.length} passed`);
    if (failed > 0) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error("Analytics smoke suite crashed:", error);
    const passed = results.filter((result) => result.passed).length;
    console.log(`\n${passed}/${results.length} passed before crash`);
    for (const result of results) {
      if (!result.passed) {
        console.log(`  ✗ ${result.name} — ${result.error}`);
      }
    }
    process.exitCode = 1;
  } finally {
    await act(async () => {
      root?.unmount();
    });
    await sleep(100);
    process.exit(process.exitCode ?? 0);
  }
}

await main();
