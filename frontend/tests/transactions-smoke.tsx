import "../tests/setup-dom.ts";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "@/App";
import { MOCK_ACCOUNT_TRANSACTIONS } from "@/mocks/accounts.mock";
import { MOCK_ACCOUNTS } from "@/mocks/accounts.mock";
import { generateTransactionCsv } from "@/lib/transaction-csv";
import { formatDate, formatSignedLKR } from "@/lib/format";

// Globals installed by setup-dom.ts (runs before React loads).
const win = (globalThis as unknown as { window: Window }).window;
const doc = (globalThis as unknown as { document: Document }).document;

Object.defineProperty(win, "innerWidth", { configurable: true, value: 1280 });
Object.defineProperty(win, "innerHeight", { configurable: true, value: 800 });
win.scrollTo = () => {};

/** CSV downloads are captured instead of navigating. */
const downloads: string[] = [];
const originalAnchorClick = win.HTMLAnchorElement.prototype.click;
(win.HTMLAnchorElement.prototype as unknown as { click: () => void }).click =
  function patchedAnchorClick(this: HTMLAnchorElement) {
    if (this.hasAttribute("download")) {
      downloads.push(this.getAttribute("download") ?? "");
      return;
    }
    return originalAnchorClick.call(this);
  };

const ALL = MOCK_ACCOUNT_TRANSACTIONS;
const TOTAL = ALL.length;
const PAGE_SIZE = 8;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(
  predicate: () => boolean,
  message: string,
  timeoutMs = 3000,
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

function countLine(): string | null {
  return query('p[role="status"]')?.textContent ?? null;
}

function tableRowCount(): number {
  return queryAll("tbody tr").length;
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

function setSelectValue(selector: string, value: string, label: string) {
  const select = query<HTMLSelectElement>(selector);
  if (!select) throw new Error(`${label} select not found`);
  const setter = Object.getOwnPropertyDescriptor(
    win.HTMLSelectElement.prototype,
    "value",
  )!.set!;
  act(() => {
    setter.call(select, value);
    select.dispatchEvent(new win.Event("change", { bubbles: true }));
  });
}

async function expectCountLine(expected: number, message: string) {
  await waitFor(
    () =>
      countLine() ===
      (expected === TOTAL
        ? `${TOTAL} transactions`
        : `${expected} of ${TOTAL} transactions`),
    `${message} (got: ${countLine()})`,
  );
  ok(true, message);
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

async function main() {
  try {
    // --------------------------------------------------- navigation + list
    await renderApp("/dashboard");
    await waitFor(
      () => !!doc.querySelector('nav[aria-label="Primary"] a[href="/transactions"]'),
      "sidebar shows the Transactions link",
    );
    ok(true, "sidebar shows the Transactions link");

    ok(
      await clickAndSettle(
        doc.querySelector(
          'nav[aria-label="Primary"] a[href="/transactions"]',
        ) as HTMLElement,
        500,
      ),
      "sidebar Transactions link is clickable",
    );
    await waitFor(
      () =>
        win.location.pathname === "/transactions" &&
        !!query('input[placeholder="Search description or reference"]'),
      "sidebar link opens the transaction history",
    );
    ok(true, "sidebar link opens the transaction history");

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
      !!doc.querySelector('[role="dialog"] a[href="/transactions"]'),
      "mobile drawer contains the transactions link (responsive)",
    );
    await clickAndSettle(
      query<HTMLButtonElement>('button[aria-label="Close navigation menu"]'),
      200,
    );

    // Table structure + count + responsive mirrors
    await waitFor(
      () => tableRowCount() === PAGE_SIZE,
      "first page lists 8 transactions",
    );
    ok(true, "first page lists 8 transactions");
    await expectCountLine(TOTAL, "total count line is displayed");
    ok(includes("Simulated"), "history is labeled simulated");
    ok(
      !!query("table") && !!query('ul[class*="md:hidden"]'),
      "responsive layout: desktop table + mobile card list both render",
    );
    ok(
      queryAll('ul[class*="md:hidden"] button').length === PAGE_SIZE,
      "mobile card list mirrors the current page",
    );

    // -------------------------------------------------------- pagination
    await waitFor(
      () => includes(`Showing 1–${PAGE_SIZE} of ${TOTAL}`),
      "pagination shows the first range",
    );
    ok(true, "pagination shows the first range");
    ok(
      (findButton("Previous") as HTMLButtonElement | null)?.disabled === true,
      "previous is disabled on page 1",
    );
    ok(
      !!query(
        'nav[aria-label="Transactions pagination"] [aria-current="page"]',
      ),
      "current page is marked aria-current",
    );

    ok(await clickAndSettle(findButton("Next"), 200), "next is clickable");
    await waitFor(
      () => includes(`Showing 9–16 of ${TOTAL}`),
      "next advances to page 2",
    );
    ok(true, "next advances to page 2");
    ok(
      (findButton("Previous") as HTMLButtonElement | null)?.disabled === false,
      "previous becomes enabled on page 2",
    );

    const pageCount = Math.ceil(TOTAL / PAGE_SIZE);
    ok(
      await clickAndSettle(findButton(String(pageCount)), 200),
      `page ${pageCount} button is clickable`,
    );
    await waitFor(
      () => includes(`Showing ${TOTAL}–${TOTAL} of ${TOTAL}`),
      "last page shows the final single row",
    );
    ok(true, "jumping to the last page shows the final row");
    ok(
      tableRowCount() === TOTAL - (pageCount - 1) * PAGE_SIZE,
      "last page row count is correct",
    );

    await clickAndSettle(findButton("1"), 200);
    await waitFor(
      () => includes(`Showing 1–${PAGE_SIZE} of ${TOTAL}`),
      "page 1 restores the first range",
    );
    ok(true, "page number buttons navigate directly");

    // ------------------------------------------------------------- search
    const salaryCount = ALL.filter((tx) =>
      tx.description.toLowerCase().includes("salary"),
    ).length;
    setInputValue(
      'input[aria-label="Search transactions"]',
      "salary",
      "search",
    );
    await expectCountLine(salaryCount, "search by description filters the list");
    ok(includes("Salary"), "matching descriptions are shown");

    setInputValue(
      'input[aria-label="Search transactions"]',
      "a1-tx-01",
      "search",
    );
    await expectCountLine(1, "search by reference narrows to one row");
    ok(includes("a1-tx-01"), "reference match is displayed");

    setInputValue('input[aria-label="Search transactions"]', "", "search");
    await expectCountLine(TOTAL, "clearing search restores the list");

    // -------------------------------------------------------- date range
    const decCount = ALL.filter((tx) => tx.date >= "2026-12-01").length;
    setInputValue("#tx-date-from", "2026-12-01", "from date");
    await expectCountLine(decCount, "from-date filter applies");

    setInputValue("#tx-date-to", "2026-12-31", "to date");
    await expectCountLine(decCount, "to-date filter keeps the December range");

    ok(
      await clickAndSettle(findButton("Clear filters"), 200),
      "clear filters button appears when date filters are active",
    );
    await expectCountLine(TOTAL, "clear filters resets the date range");

    const beforeCount = ALL.filter((tx) => tx.date <= "2026-11-30").length;
    setInputValue("#tx-date-to", "2026-11-30", "to date");
    await expectCountLine(beforeCount, "to-date-only filter applies");
    await clickAndSettle(findButton("Clear filters"), 200);
    await expectCountLine(TOTAL, "date filters cleared again");

    // ------------------------------------------------------------ category
    const diningCount = ALL.filter((tx) => tx.category === "Dining").length;
    setSelectValue(
      'select[aria-label="Filter by category"]',
      "Dining",
      "category",
    );
    await expectCountLine(diningCount, "category filter applies");
    ok(diningCount > 0, "dining category has rows to show");

    setSelectValue('select[aria-label="Filter by category"]', "all", "category");
    await expectCountLine(TOTAL, "category filter resets");

    // ------------------------------------------------------------- status
    const pendingCount = ALL.filter((tx) => tx.status === "pending").length;
    const failedCount = ALL.filter((tx) => tx.status === "failed").length;
    ok(
      await clickAndSettle(findButton("Pending"), 150),
      "status filter: Pending clickable",
    );
    await expectCountLine(pendingCount, "pending status filter applies");
    ok(
      includes("Pending"),
      "pending rows are shown with their badge",
    );

    await clickAndSettle(findButton("Failed"), 150);
    await expectCountLine(failedCount, "failed status filter applies");

    await clickAndSettle(findButton("All statuses"), 150);
    await expectCountLine(TOTAL, "status filter resets to all");

    // ---------------------------------------------------------- direction
    const creditCount = ALL.filter((tx) => tx.direction === "credit").length;
    const debitCount = ALL.filter((tx) => tx.direction === "debit").length;
    await clickAndSettle(findButton("Credits"), 150);
    await expectCountLine(creditCount, "credit direction filter applies");

    await clickAndSettle(findButton("Debits"), 150);
    await expectCountLine(debitCount, "debit direction filter applies");

    await clickAndSettle(findButton("All"), 150);
    await expectCountLine(TOTAL, "direction filter resets to all");

    // ------------------------------------------------- combined filters
    setSelectValue(
      'select[aria-label="Filter by category"]',
      "Dining",
      "category",
    );
    await clickAndSettle(findButton("Debits"), 150);
    const diningDebits = ALL.filter(
      (tx) => tx.category === "Dining" && tx.direction === "debit",
    ).length;
    await expectCountLine(diningDebits, "category + direction combine");
    await clickAndSettle(findButton("Clear filters"), 200);
    await expectCountLine(TOTAL, "combined filters cleared");

    // ------------------------------------------------------------- export
    setSelectValue(
      'select[aria-label="Filter by category"]',
      "Dining",
      "category",
    );
    await expectCountLine(diningCount, "export uses the filtered set");

    ok(
      await clickAndSettle(findButton("Export CSV"), 150),
      "export CSV button is clickable",
    );
    await waitFor(
      () =>
        downloads.some(
          (name) =>
            name.startsWith("nexus-transactions-") && name.endsWith(".csv"),
        ),
      "export triggers a CSV download",
    );
    ok(
      downloads.some((name) => name.endsWith(".csv")),
      `CSV filename is simulated export (${downloads.at(-1)})`,
    );

    // CSV content reconciles with the filtered set (pure lib check)
    const accountNameById = Object.fromEntries(
      MOCK_ACCOUNTS.map((account) => [account.id, account.name]),
    );
    const diningTx = ALL.filter((tx) => tx.category === "Dining");
    const csv = generateTransactionCsv(
      diningTx,
      {
        search: "",
        from: "",
        to: "",
        category: "Dining",
        status: "all",
        direction: "all",
      },
      accountNameById,
    );
    const csvLines = csv.split("\n");
    ok(
      csv.includes("SIMULATED") && csv.includes("NEXUS BANK"),
      "CSV is clearly marked simulated",
    );
    ok(
      csvLines.length === 11 + diningTx.length,
      `CSV row count reconciles (${csvLines.length} lines for ${diningTx.length} rows)`,
    );
    ok(
      csv.includes(diningTx[0]?.description ?? "___"),
      "CSV contains the filtered descriptions",
    );

    setInputValue(
      'input[aria-label="Search transactions"]',
      "zzzz-no-match",
      "search",
    );
    await waitFor(
      () => includes("No transactions match"),
      "no-match search shows empty state",
    );
    ok(
      findButton("Export CSV")?.disabled === true,
      "export is disabled when there are no results",
    );
    await clickAndSettle(findButton("Clear filters"), 200);
    await expectCountLine(TOTAL, "cleared after export checks");

    // ------------------------------------------------------ details page
    const firstRow = query("tbody tr");
    ok(!!firstRow, "a transaction row is present");
    await clickAndSettle(firstRow, 500);
    await waitFor(
      () =>
        /^\/transactions\/[A-Za-z0-9-]+$/.test(win.location.pathname) &&
        win.location.pathname !== "/transactions",
      `row click opens the details page (${win.location.pathname})`,
    );
    const openedId = win.location.pathname.split("/").pop() ?? "";
    const openedTx = ALL.find((tx) => tx.id === openedId);
    ok(!!openedTx, `details opened for ${openedId}`);
    if (openedTx) {
      await waitFor(
        () =>
          includes(openedTx.id) &&
          includes(formatDate(openedTx.date)) &&
          includes(formatSignedLKR(openedTx.amount, openedTx.direction)),
        "details show reference, date and signed amount",
      );
      ok(true, "details show reference, date and signed amount");
      ok(
        !!query(`a[href="/accounts/${openedTx.accountId}"]`),
        "details link to the owning account",
      );
      ok(
        includes("Simulated"),
        "details are labeled simulated",
      );
      ok(
        includes("Transaction details"),
        "details screen shows its heading",
      );
    }

    ok(
      await clickAndSettle(findLinkText("Back to transactions"), 400),
      "back to transactions is clickable",
    );
    await waitFor(
      () => win.location.pathname === "/transactions",
      "back navigation returns to the history",
    );
    ok(true, "back navigation returns to the history");

    // ------------------------------------------------------ routes + edge
    await renderApp("/transactions/tx-does-not-exist");
    await waitFor(
      () => includes("Transaction not found"),
      "unknown transaction id shows a helpful notice",
    );
    ok(true, "unknown transaction id does not crash");

    await renderApp("/dashboard/transactions");
    await waitFor(
      () =>
        win.location.pathname === "/transactions" &&
        !!query('input[placeholder="Search description or reference"]'),
      "/dashboard/transactions redirects to /transactions",
    );
    ok(true, "legacy route redirects to the transaction history");

    // ------------------------------------------------------------- summary
    const passed = results.filter((result) => result.passed).length;
    const failed = results.length - passed;
    console.log("\nTransactions smoke tests\n");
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
    console.error("Transactions smoke suite crashed:", error);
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

function findLinkText(text: string): HTMLAnchorElement | null {
  return queryAll("a").find(
    (anchor) => (anchor.textContent ?? "").trim() === text,
  ) as HTMLAnchorElement | null;
}

await main();
