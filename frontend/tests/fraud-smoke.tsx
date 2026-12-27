import "../tests/setup-dom.ts";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "@/App";
import { FRAUD_DISCLAIMER, MOCK_FRAUD_ALERTS } from "@/mocks/fraud.mock";
import {
  __simulateFraudFailure,
  calculateFraudStats,
} from "@/services/fraud.service";

const win = (globalThis as unknown as { window: Window }).window;
const doc = (globalThis as unknown as { document: Document }).document;

Object.defineProperty(win, "innerWidth", { configurable: true, value: 1280 });
Object.defineProperty(win, "innerHeight", { configurable: true, value: 800 });
win.scrollTo = () => {};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(
  predicate: () => boolean,
  message: string,
  timeoutMs = 6000,
) {
  const start = performance.now();
  while (!predicate()) {
    if (performance.now() - start > timeoutMs) {
      throw new Error(`waitFor failed: ${message}`);
    }
    await sleep(25);
  }
}

function query<T extends HTMLElement = HTMLElement>(selector: string): T | null {
  return doc.querySelector(selector) as T | null;
}
function queryAll(selector: string): HTMLElement[] {
  return Array.from(doc.querySelectorAll(selector)) as HTMLElement[];
}
function includes(text: string): boolean {
  return doc.body.textContent?.includes(text) ?? false;
}
function findButton(text: string): HTMLButtonElement | null {
  return (
    queryAll("button").find((button) => button.textContent?.trim() === text) ??
    null
  );
}
function statValue(stat: string): string | null {
  return (
    query(`[data-stat="${stat}"] [data-stat-value]`)?.textContent?.trim() ??
    null
  );
}
function alertCard(alertId: string): HTMLElement | null {
  return query(`[data-fraud-alert="${alertId}"]`);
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

function setInputValue(selector: string, value: string, label: string): void {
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

function setTextareaValue(selector: string, value: string): void {
  const textarea = query<HTMLTextAreaElement>(selector);
  if (!textarea) throw new Error("investigation note textarea not found");
  const setter = Object.getOwnPropertyDescriptor(
    win.HTMLTextAreaElement.prototype,
    "value",
  )!.set!;
  act(() => {
    setter.call(textarea, value);
    textarea.dispatchEvent(new win.Event("input", { bubbles: true }));
  });
}

function setSelectValue(
  selector: string,
  value: string,
  label: string,
): void {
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

let root: Root | null = null;
async function renderApp(initialPath: string): Promise<void> {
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

const results: Array<{ name: string; passed: boolean; error?: string }> = [];
function ok(passed: boolean, name: string, error?: unknown): void {
  results.push({
    name,
    passed,
    error: passed ? undefined : String(error ?? ""),
  });
}

function runFixtureChecks(): void {
  const stats = calculateFraudStats(MOCK_FRAUD_ALERTS);
  ok(
    stats.totalAlerts === 6 &&
      stats.openAlerts === 2 &&
      stats.highRiskAlerts === 3 &&
      stats.escalatedAlerts === 1,
    "fraud statistics are derived from fictional alerts",
  );
  ok(
    new Set(MOCK_FRAUD_ALERTS.map((alert) => alert.riskLevel)).size === 4 &&
      new Set(MOCK_FRAUD_ALERTS.map((alert) => alert.status)).size === 4 &&
      MOCK_FRAUD_ALERTS.every((alert) =>
        alert.riskScore >= 0 && alert.riskScore <= 100,
      ),
    "fixture covers four risk levels, four review states, and 0–100 scores",
  );
  ok(
    MOCK_FRAUD_ALERTS.every((alert) =>
      alert.transactions.every(
        (transaction) => transaction.alertId === alert.id,
      ),
    ) && FRAUD_DISCLAIMER.includes("does not detect"),
    "fraud fixtures are related and explicitly non-detection mock data",
  );
}

async function main(): Promise<void> {
  try {
    runFixtureChecks();

    // Query failure and retry state.
    __simulateFraudFailure(true);
    await renderApp("/employee/fraud");
    await waitFor(
      () => includes("Couldn't load fraud alerts"),
      "fraud query error state",
    );
    ok(
      includes("Unable to load fraud investigation data. Please try again.") &&
        Boolean(findButton("Try again")),
      "fraud query error and retry button render",
    );
    __simulateFraudFailure(false);
    ok(await clickAndSettle(findButton("Try again"), 100), "retry fraud alerts");
    await waitFor(
      () => includes("Fraud alert overview") && queryAll("[data-fraud-alert]").length === 6,
      "fraud alerts load after retry",
    );
    ok(true, "fraud overview route loads after retry");

    ok(
      statValue("fraud-total") === "6" &&
        statValue("fraud-open") === "2" &&
        statValue("fraud-high-risk") === "3" &&
        statValue("fraud-escalated") === "1",
      "fraud overview shows derived alert statistics",
    );
    ok(
      includes("96/100") && includes("Critical risk") &&
        includes("Repeated high-value transfers") &&
        includes("Tharindu Jayasinghe") &&
        includes("NEX-FRAUD-001-A") &&
        includes(FRAUD_DISCLAIMER),
      "overview shows mock risk, reason, customer, transaction, and disclaimer",
    );
    ok(
      Boolean(
        doc.querySelector(
          'nav[aria-label="Employee navigation"] a[href="/employee/fraud"]',
        ),
      ),
      "employee navigation includes fraud alerts",
    );

    // Status, risk, and text filters, including an empty result.
    setSelectValue(
      'select[aria-label="Filter fraud alerts by review status"]',
      "open",
      "fraud review status filter",
    );
    await waitFor(
      () => includes("2 of 6 alerts") && queryAll("[data-fraud-alert]").length === 2,
      "open fraud filter",
    );
    ok(
      Boolean(alertCard("fraud-001")) && Boolean(alertCard("fraud-003")) &&
        !alertCard("fraud-002"),
      "review status filter shows only open alerts",
    );
    setSelectValue(
      'select[aria-label="Filter fraud alerts by review status"]',
      "all",
      "fraud review status filter",
    );
    setSelectValue(
      'select[aria-label="Filter fraud alerts by risk level"]',
      "critical",
      "fraud risk filter",
    );
    await waitFor(
      () => includes("2 of 6 alerts") && queryAll("[data-fraud-alert]").length === 2,
      "critical fraud filter",
    );
    ok(
      Boolean(alertCard("fraud-001")) && Boolean(alertCard("fraud-005")) &&
        !alertCard("fraud-002"),
      "risk filter shows critical mock-classified alerts",
    );
    await clickAndSettle(findButton("Clear filters"));
    await waitFor(() => queryAll("[data-fraud-alert]").length === 6, "clear fraud filters");
    setInputValue(
      'input[aria-label="Search fraud alerts"]',
      "NEX-FRAUD-003",
      "fraud transaction search",
    );
    await waitFor(
      () => includes("1 of 6 alerts") && queryAll("[data-fraud-alert]").length === 1,
      "fraud transaction search",
    );
    ok(
      Boolean(alertCard("fraud-003")) && !alertCard("fraud-001"),
      "text search matches suspicious transaction references",
    );
    setInputValue(
      'input[aria-label="Search fraud alerts"]',
      "no-such-fraud-alert",
      "empty fraud search",
    );
    await waitFor(() => includes("No fraud alerts match"), "fraud empty state");
    ok(true, "combined fraud filters produce an empty state");
    await clickAndSettle(findButton("Clear filters"));
    await waitFor(() => queryAll("[data-fraud-alert]").length === 6, "restored fraud alerts");

    // Detail route via the reusable alert card link.
    const detailLink = query<HTMLAnchorElement>(
      '[data-fraud-alert="fraud-001"] a[href="/employee/fraud/fraud-001"]',
    );
    ok(await clickAndSettle(detailLink, 100), "open fraud investigation");
    await waitFor(
      () =>
        win.location.pathname === "/employee/fraud/fraud-001" &&
        includes("Alert reason & risk") &&
        includes("Tharindu Jayasinghe"),
      "fraud investigation route",
    );
    ok(
      includes("96/100") && includes("Critical risk") &&
        includes("Customer information") &&
        includes("tharindu.j@nexusbank.demo") &&
        includes("NEX-FRAUD-001-A") &&
        includes("LKR 185,000.00") &&
        includes("Customer has not confirmed") &&
        Boolean(query('[role="progressbar"][aria-valuenow="96"]')),
      "detail shows customer, transaction, notes, reason, and mock 0–100 risk",
    );
    ok(
      Boolean(findButton("Mark as reviewed")) &&
        Boolean(findButton("Escalate")) &&
        Boolean(findButton("Dismiss")),
      "open investigation exposes all mock review actions",
    );

    // Note validation and persistence.
    ok(await clickAndSettle(findButton("Add note")), "submit empty investigation note");
    await waitFor(() => includes("Enter an investigation note"), "note validation");
    ok(true, "investigation note requires a non-empty value");
    setTextareaValue(
      "#investigation-note",
      "Reviewed in a fictional fraud smoke test.",
    );
    ok(await clickAndSettle(findButton("Add note"), 100), "add investigation note");
    await waitFor(
      () => includes("Reviewed in a fictional fraud smoke test."),
      "saved investigation note",
    );
    ok(
      includes("Investigation note added") &&
        includes("Reviewed in a fictional fraud smoke test."),
      "mock investigation note is saved in the alert",
    );

    // Review, escalate, and dismiss actions update mock status and controls.
    ok(await clickAndSettle(findButton("Mark as reviewed"), 100), "mark fraud alert reviewed");
    await waitFor(
      () => includes("Alert fraud-001 reviewed by mock action."),
      "reviewed fraud status",
    );
    ok(
      !findButton("Mark as reviewed") && includes("This alert is reviewed"),
      "reviewed alert closes mock review actions",
    );

    await renderApp("/employee/fraud/fraud-003");
    await waitFor(() => includes("Fraud alert fraud-003"), "escalation investigation route");
    ok(await clickAndSettle(findButton("Escalate"), 100), "escalate fraud alert");
    await waitFor(
      () => includes("Alert fraud-003 escalated by mock action."),
      "escalated fraud status",
    );
    ok(
      !findButton("Escalate") && Boolean(findButton("Dismiss")),
      "escalated alert retains dismissal but not duplicate escalation",
    );
    ok(await clickAndSettle(findButton("Dismiss"), 100), "dismiss fraud alert");
    await waitFor(
      () => includes("Alert fraud-003 dismissed by mock action."),
      "dismissed fraud status",
    );
    ok(
      !findButton("Mark as reviewed") && !findButton("Dismiss") &&
        includes("This alert is dismissed"),
      "dismissed alert closes mock review actions",
    );

    await renderApp("/employee/fraud");
    await waitFor(
      () =>
        statValue("fraud-open") === "0" &&
        alertCard("fraud-003")?.textContent?.includes("Dismissed") === true,
      "updated fraud overview",
    );
    ok(
      alertCard("fraud-003")?.textContent?.includes("Dismissed") === true &&
        statValue("fraud-open") === "0",
      "mock review actions update the overview dataset",
    );

    await renderApp("/employee/fraud/fraud-missing");
    await waitFor(() => includes("Fraud alert not found"), "unknown fraud alert");
    ok(true, "unknown fraud alert ID renders a not-found state");

    const passed = results.filter((result) => result.passed).length;
    console.log("\nFraud investigation smoke tests\n");
    for (const result of results) {
      console.log(
        `  ${result.passed ? "✓" : "✗"} ${result.name}${
          result.passed ? "" : ` — ${result.error}`
        }`,
      );
    }
    console.log(`\n${passed}/${results.length} passed`);
    if (passed !== results.length) process.exitCode = 1;
  } catch (error) {
    console.error("Fraud smoke crashed:", error);
    const passed = results.filter((result) => result.passed).length;
    console.log(`\n${passed}/${results.length} passed before crash`);
    process.exitCode = 1;
  } finally {
    __simulateFraudFailure(false);
    await act(async () => {
      root?.unmount();
    });
    await sleep(100);
    process.exit(process.exitCode ?? 0);
  }
}

await main();
