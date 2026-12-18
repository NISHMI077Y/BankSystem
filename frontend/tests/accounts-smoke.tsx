/**
 * Headless smoke test for the Account Management module (4 routes).
 * Exercises the real <App />: list search/filter, details, not-found,
 * activity search/filters, statements selection + mock CSV download,
 * sidebar integration and the /dashboard/accounts redirect.
 *
 * Run from frontend/ (jsdom is a test-only, unsaved dependency):
 *   npm install --no-save jsdom
 *   npx esbuild tests/accounts-smoke.tsx --bundle --format=esm --platform=node \
 *     --jsx=automatic --define:process.env.NODE_ENV='"development"' \
 *     --external:jsdom --outfile=dist/accounts-smoke.mjs
 *   node dist/accounts-smoke.mjs
 */
import "./setup-dom";

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "@/App";
import {
  MOCK_ACCOUNT_TRANSACTIONS,
  MOCK_ACCOUNTS,
  MOCK_STATEMENTS,
} from "@/mocks/accounts.mock";
import { generateStatementCsv } from "@/lib/statement-csv";

const doc = (globalThis as unknown as { document: Document }).document;
const win = (globalThis as unknown as { window: Window }).window;

// Swallow programmatic file-download clicks so jsdom doesn't attempt navigation.
const originalAnchorClick = win.HTMLAnchorElement.prototype.click;
win.HTMLAnchorElement.prototype.click = function patchedAnchorClick(
  this: HTMLAnchorElement,
) {
  if (this.hasAttribute("download")) return;
  return originalAnchorClick.call(this);
};

let failures = 0;
function ok(condition: unknown, message: string) {
  if (condition) {
    console.log(`  PASS  ${message}`);
  } else {
    failures += 1;
    console.error(`  FAIL  ${message}`);
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(
  predicate: () => boolean,
  message: string,
  timeoutMs = 5000,
): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    if (predicate()) {
      ok(true, message);
      return true;
    }
    if (Date.now() >= deadline) {
      ok(false, message);
      return false;
    }
    await act(async () => {
      await sleep(100);
    });
  }
}

function click(element: Element) {
  const options = { bubbles: true, cancelable: true, button: 0 };
  element.dispatchEvent(new win.MouseEvent("pointerdown", options));
  element.dispatchEvent(new win.MouseEvent("mousedown", options));
  element.dispatchEvent(new win.MouseEvent("pointerup", options));
  element.dispatchEvent(new win.MouseEvent("mouseup", options));
  element.dispatchEvent(new win.MouseEvent("click", options));
}

async function clickAndSettle(element: Element, ms = 250) {
  await act(async () => {
    click(element);
    await sleep(ms);
  });
}

function setInputValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    win.HTMLInputElement.prototype,
    "value",
  )!.set!;
  setter.call(input, value);
  input.dispatchEvent(new win.Event("input", { bubbles: true }));
}

function setSelectValue(select: HTMLSelectElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    win.HTMLSelectElement.prototype,
    "value",
  )!.set!;
  setter.call(select, value);
  select.dispatchEvent(new win.Event("change", { bubbles: true }));
}

function navigate(path: string) {
  win.history.pushState({}, "", path);
  win.dispatchEvent(new win.PopStateEvent("popstate"));
}

function buttonByText(text: string): HTMLButtonElement | null {
  return (
    Array.from(doc.querySelectorAll("button")).find((button) =>
      button.textContent?.includes(text),
    ) ?? null
  );
}

function linkByText(text: string): HTMLAnchorElement | null {
  return (
    Array.from(doc.querySelectorAll("a")).find((anchor) =>
      anchor.textContent?.includes(text),
    ) ?? null
  );
}

async function main() {
  console.log("\n=== Accounts: CSV generator (pure function) ===");
  const novStatement = MOCK_STATEMENTS.find(
    (statement) => statement.id === "st-acc-1-2026-11",
  )!;
  const csv = generateStatementCsv(
    MOCK_ACCOUNTS[0],
    novStatement,
    MOCK_ACCOUNT_TRANSACTIONS.filter((entry) => entry.accountId === "acc-1"),
  );
  ok(
    csv.includes("SIMULATED") &&
      csv.includes("November 2026") &&
      csv.includes("Date,Description,Category") &&
      csv.includes("NEXUS BANK"),
    "statement CSV generated with sample content",
  );
  ok(
    novStatement.openingBalance + novStatement.totalCredits - novStatement.totalDebits ===
      novStatement.closingBalance,
    "statement math reconciles (opening + credits − debits = closing)",
  );

  // Route: /accounts
  win.history.pushState({}, "", "/accounts");
  const root: Root = createRoot(doc.getElementById("root")!);
  await act(async () => {
    root.render(<App />);
  });

  console.log("\n=== My Accounts — /accounts ===");
  await waitFor(
    () => doc.body.textContent?.includes("My Accounts") ?? false,
    "page renders",
  );
  await waitFor(
    () => doc.body.textContent?.includes("Primary Savings Account") ?? false,
    "accounts loaded (skeleton → content)",
  );
  ok(
    doc.body.textContent?.includes("Current Account") &&
      doc.body.textContent?.includes("•••• 4821") &&
      doc.body.textContent?.includes("•••• 7309"),
    "both accounts with masked numbers",
  );
  ok(
    doc.body.textContent?.includes("LKR 850,000.00") &&
      doc.body.textContent?.includes("LKR 400,000.00"),
    "available balances shown",
  );
  ok(
    (doc.body.textContent?.match(/Active/g) ?? []).length >= 2,
    "active status badges shown",
  );
  ok(
    doc.body.textContent?.includes("LKR 1,250,000.00"),
    "combined balance reconciles with dashboard total",
  );

  // Search + filter
  const search = doc.querySelector<HTMLInputElement>("#account-search")!;
  await act(async () => setInputValue(search, "current"));
  await act(async () => {});
  ok(
    (doc.body.textContent?.includes("Current Account") ?? false) &&
      !(doc.body.textContent?.includes("Primary Savings Account") ?? false),
    "search filters to Current Account only",
  );

  await act(async () => setInputValue(search, "zzz"));
  await act(async () => {});
  ok(
    doc.body.textContent?.includes("No accounts found"),
    "empty state when no accounts match",
  );
  ok(Boolean(buttonByText("Clear filters")), "clear filters offered");
  await clickAndSettle(buttonByText("Clear filters")!, 150);
  ok(
    doc.body.textContent?.includes("Primary Savings Account") &&
      doc.body.textContent?.includes("Current Account"),
    "clear filters restores both accounts",
  );

  const typeGroup = doc.querySelector('[aria-label="Filter accounts by type"]')!;
  await clickAndSettle(
    Array.from(typeGroup.querySelectorAll("button")).find(
      (button) => button.textContent === "Savings",
    )!,
    150,
  );
  ok(
    (doc.body.textContent?.includes("Primary Savings Account") ?? false) &&
      !(doc.body.textContent?.includes("Current Account") ?? false),
    "type filter (Savings) narrows the list",
  );
  await clickAndSettle(
    Array.from(typeGroup.querySelectorAll("button")).find(
      (button) => button.textContent === "All",
    )!,
    150,
  );

  console.log("\n=== Account Details — /accounts/:accountId ===");
  await clickAndSettle(linkByText("View details")!, 400);
  await waitFor(
    () =>
      win.location.pathname === "/accounts/acc-1" &&
      (doc.body.textContent?.includes("Available balance") ?? false),
    "navigates to account details",
  );
  await waitFor(
    () => doc.body.textContent?.includes("LKR 850,000.00") ?? false,
    "hero balance rendered",
  );
  ok(
    doc.body.textContent?.includes("Account information") &&
      doc.body.textContent?.includes("Monthly"),
    "account information panel rendered",
  );
  ok(Boolean(linkByText("Quick transfer")), "quick transfer action present");
  ok(
    linkByText("Quick transfer")?.getAttribute("href") ===
      "/dashboard/transfers",
    "quick transfer points to transfers route",
  );
  await waitFor(
    () => (doc.querySelectorAll("tbody tr").length ?? 0) > 0,
    "recent account activity rendered",
  );
  ok(
    Boolean(linkByText("My Accounts")),
    "back-to-My-Accounts link present",
  );

  console.log("\n=== Not found state ===");
  await act(async () => {
    navigate("/accounts/nope");
    await sleep(800);
  });
  await waitFor(
    () => doc.body.textContent?.includes("Account not found") ?? false,
    "unknown account id shows not-found state",
  );
  await clickAndSettle(linkByText("Back to My Accounts")!, 400);
  await waitFor(
    () => win.location.pathname === "/accounts",
    "back link returns to accounts list",
  );
  await waitFor(
    () => doc.body.textContent?.includes("Primary Savings Account") ?? false,
    "accounts list reloaded",
  );

  console.log("\n=== Account Activity — /accounts/:accountId/activity ===");
  await clickAndSettle(
    Array.from(doc.querySelectorAll("a")).find(
      (anchor) =>
        anchor.getAttribute("href") === "/accounts/acc-1/activity",
    )!,
    400,
  );
  await waitFor(
    () => doc.body.textContent?.includes("Account Activity") ?? false,
    "activity page renders",
  );
  await waitFor(
    () => (doc.querySelectorAll("tbody tr").length ?? 0) >= 10,
    "full transaction list loaded (13 rows)",
  );

  const activitySearch =
    doc.querySelector<HTMLInputElement>("#activity-search")!;
  await act(async () => setInputValue(activitySearch, "salary"));
  await act(async () => {});
  ok(
    doc.querySelectorAll("tbody tr").length === 2,
    "activity search filters to 2 salary rows",
  );

  await clickAndSettle(
    Array.from(
      doc
        .querySelector('[aria-label="Filter by direction"]')!
        .querySelectorAll("button"),
    ).find((button) => button.textContent === "Debits")!,
    150,
  );
  ok(
    doc.body.textContent?.includes("No transactions found"),
    "combined filters produce empty state",
  );
  await clickAndSettle(buttonByText("Clear filters")!, 150);
  ok(
    doc.querySelectorAll("tbody tr").length === 13,
    "clear filters restores all 13 rows",
  );

  await act(async () =>
    setSelectValue(
      doc.querySelector<HTMLSelectElement>("#activity-status")!,
      "failed",
    ),
  );
  await act(async () => {});
  ok(
    doc.querySelectorAll("tbody tr").length === 1 &&
      (doc.body.textContent?.includes("International wire transfer attempt") ??
        false),
    "status filter isolates the failed transaction",
  );
  await act(async () =>
    setSelectValue(
      doc.querySelector<HTMLSelectElement>("#activity-status")!,
      "all",
    ),
  );
  await act(async () => {});

  console.log("\n=== Account Statements — /accounts/:accountId/statements ===");
  await clickAndSettle(linkByText("Account details")!, 400);
  await waitFor(
    () => doc.body.textContent?.includes("Account information") ?? false,
    "returns to details page",
  );
  await clickAndSettle(
    Array.from(doc.querySelectorAll("a")).find(
      (anchor) =>
        anchor.getAttribute("href") === "/accounts/acc-1/statements",
    )!,
    400,
  );
  await waitFor(
    () => doc.body.textContent?.includes("Monthly statements") ?? false,
    "statements page renders",
  );
  await waitFor(
    () => doc.body.textContent?.includes("November 2026") ?? false,
    "statement list loaded (6 periods)",
  );
  ok(
    doc.querySelectorAll('[aria-pressed="true"]').length >= 1,
    "a statement is pre-selected",
  );
  await waitFor(
    () =>
      (doc.body.textContent?.includes("Statement preview") ?? false) &&
      (doc.body.textContent?.includes("November 2026") ?? false),
    "preview shows the newest available statement (November)",
  );
  ok(
    (doc.body.textContent?.match(/Processing/g) ?? []).length >= 1,
    "December statement clearly marked Processing",
  );

  // Switch to December → download disabled
  await clickAndSettle(
    Array.from(doc.querySelectorAll("button")).find(
      (button) =>
        button.textContent?.includes("December 2026") &&
        button.hasAttribute("aria-pressed"),
    )!,
    200,
  );
  await waitFor(
    () => doc.body.textContent?.includes("still being generated") ?? false,
    "processing notice shown for December",
  );
  const downloadButton = Array.from(doc.querySelectorAll("button")).find(
    (button) => button.textContent?.includes("Download CSV"),
  ) as HTMLButtonElement | null;
  ok(downloadButton?.disabled === true, "download disabled while processing");

  // Back to November → download works
  await clickAndSettle(
    Array.from(doc.querySelectorAll("button")).find(
      (button) =>
        button.textContent?.includes("November 2026") &&
        button.hasAttribute("aria-pressed"),
    )!,
    200,
  );
  const downloadNov = Array.from(doc.querySelectorAll("button")).find(
    (button) => button.textContent?.includes("Download CSV"),
  ) as HTMLButtonElement | null;
  ok(downloadNov?.disabled === false, "download enabled for available statement");
  await clickAndSettle(downloadNov!, 300);
  await waitFor(
    () => doc.body.textContent?.includes("Sample CSV downloaded") ?? false,
    "download confirmation shown (mock file generated locally)",
  );

  console.log("\n=== Integration: sidebar + redirect ===");
  await act(async () => {
    navigate("/dashboard/accounts");
    await sleep(500);
  });
  await waitFor(
    () => win.location.pathname === "/accounts",
    "/dashboard/accounts redirects to /accounts",
  );
  await clickAndSettle(
    doc.querySelector<HTMLAnchorElement>(
      'nav[aria-label="Primary"] a[href="/dashboard"]',
    )!,
    500,
  );
  await waitFor(
    () => doc.body.textContent?.includes("Total Balance") ?? false,
    "sidebar Overview returns to dashboard (regression)",
  );
  await clickAndSettle(
    doc.querySelector<HTMLAnchorElement>(
      'nav[aria-label="Primary"] a[href="/accounts"]',
    )!,
    500,
  );
  await waitFor(
    () => doc.body.textContent?.includes("Combined balance") ?? false,
    "sidebar My Accounts opens the accounts module",
  );

  await act(async () => root.unmount());

  console.log(
    failures === 0
      ? "\nALL CHECKS PASSED ✅"
      : `\n${failures} CHECK(S) FAILED ❌`,
  );
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error("SMOKE TEST CRASHED:", error);
  process.exit(1);
});
