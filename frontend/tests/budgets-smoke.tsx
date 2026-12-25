import "../tests/setup-dom.ts";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "@/App";
import { ANALYTICS_MONTHS } from "@/mocks/analytics.mock";
import { MOCK_BUDGETS } from "@/mocks/budgets.mock";
import {
  evaluateBudget,
  getBudgetSpent,
  budgetFormSchema,
  __simulateBudgetsFailure,
} from "@/services/budget.service";
import type { Budget } from "@/types/budget.types";

const win = (globalThis as unknown as { window: Window }).window;
const doc = (globalThis as unknown as { document: Document }).document;

Object.defineProperty(win, "innerWidth", { configurable: true, value: 1280 });
Object.defineProperty(win, "innerHeight", { configurable: true, value: 800 });
win.scrollTo = () => {};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(predicate: () => boolean, message: string, timeoutMs = 5000) {
  const start = performance.now();
  while (!predicate()) {
    if (performance.now() - start > timeoutMs) throw new Error(`waitFor failed: ${message}`);
    await sleep(25);
  }
}

function query(selector: string): HTMLElement | null {
  return doc.querySelector(selector) as HTMLElement | null;
}
function queryAll(selector: string): HTMLElement[] {
  return Array.from(doc.querySelectorAll(selector)) as HTMLElement[];
}
function includes(text: string): boolean {
  return doc.body.textContent?.includes(text) ?? false;
}
function count(text: string): number {
  return (doc.body.textContent ?? "").split(text).length - 1;
}
function findButton(text: string): HTMLButtonElement | null {
  return (
    queryAll("button").find((b) => b.textContent?.trim() === text) ?? null
  );
}
function findButtonInCard(cardLabel: string, buttonText: string): HTMLButtonElement | null {
  return (
    queryAll("button").find((b) => {
      if (b.textContent?.trim() !== buttonText) return false;
      let node: HTMLElement | null = b.parentElement;
      for (let i = 0; i < 12 && node; i++) {
        if (
          node.classList.contains("rounded-xl") &&
          node.textContent?.includes(cardLabel)
        )
          return true;
        node = node.parentElement;
      }
      return false;
    }) ?? null
  );
}

async function clickAndSettle(element: HTMLElement | null, settleMs = 600): Promise<boolean> {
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
  const setter = Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, "value")!.set!;
  act(() => {
    setter.call(input, value);
    input.dispatchEvent(new win.Event("input", { bubbles: true }));
  });
}

function setSelectValue(selector: string, value: string, label: string) {
  const el = query<HTMLSelectElement>(selector);
  if (!el) throw new Error(`${label} select not found`);
  const setter = Object.getOwnPropertyDescriptor(win.HTMLSelectElement.prototype, "value")!.set!;
  act(() => {
    setter.call(el, value);
    el.dispatchEvent(new win.Event("change", { bubbles: true }));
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

const results: Array<{ name: string; passed: boolean; error?: string }> = [];
function ok(passed: boolean, name: string, error?: unknown) {
  results.push({ name, passed, error: passed ? undefined : String(error ?? "") });
}

/* ===================== Part A: pure calculations ===================== */

function runCalculationChecks() {
  // Spend is derived from the analytics expense matrix (no duplication).
  const dec = ANALYTICS_MONTHS.find((m) => m.month === "2026-12")!;
  const foodSpent = dec.expenses.Food; // 14,800
  ok(foodSpent === 14800, `Dec Food spend from analytics matrix (${foodSpent})`);

  const budgets = fetchBudgetsSync();
  const foodDec = budgets.find((b) => b.category === "Food" && b.month === "2026-12")!;
  ok(getBudgetSpent(foodDec) === 14800, "getBudgetSpent matches analytics");

  const cases: Array<[string, string, number, number, string]> = [
    ["Food", "2026-12", 15000, 98.7, "approaching"],
    ["Shopping", "2026-12", 10000, 85.0, "approaching"],
    ["Transport", "2026-12", 6000, 73.3, "on-track"],
    ["Utilities", "2026-12", 7000, 82.9, "approaching"],
    ["Entertainment", "2026-12", 4000, 105.0, "over"],
    ["Healthcare", "2026-12", 5000, 48.0, "on-track"],
    ["Food", "2026-11", 15000, 81.3, "approaching"],
    ["Shopping", "2026-11", 8000, 76.3, "on-track"],
    ["Entertainment", "2026-11", 4000, 82.5, "approaching"],
    ["Utilities", "2026-11", 7000, 71.4, "on-track"],
  ];
  for (const [category, month, limit, expectedPercent, expectedStatus] of cases) {
    const budget = { id: `t-${category}`, category, month, limit, createdAt: month + "-01" } as Budget;
    const e = evaluateBudget(budget);
    ok(
      e.percent === expectedPercent && e.status === expectedStatus,
      `${category} ${month}: ${e.percent}% ${e.status}`,
    );
    ok(
      e.remaining === limit - getBudgetSpent(budget),
      `${category} remaining = limit - spent`,
    );
  }

  // Zod schema rejects empty category and bad amount.
  const bad = budgetFormSchema.safeParse({ category: "", month: "2026-12", amount: "0" });
  ok(!bad.success, "schema rejects empty category / zero amount");
  const good = budgetFormSchema.safeParse({ category: "Food", month: "2026-12", amount: "15000" });
  ok(good.success, "schema accepts a valid budget");

  // Service: duplicate category+month rejected, update changes limit.
  ok(
    fetchBudgetsSync().some((b) => b.category === "Food" && b.month === "2026-12"),
    "seed has a Dec Food budget",
  );
}

function fetchBudgetsSync(): Budget[] {
  // Sync mirror of the seeded store for pure checks. Service keeps the
  // store private, but the seed copy is fixed and sufficient here.
  return MOCK_BUDGETS_COPY;
}
const MOCK_BUDGETS_COPY: Budget[] = MOCK_BUDGETS.map((b) => ({ ...b }));

/* ======================= Part B: screen checks ======================= */

async function main() {
  try {
    runCalculationChecks();

    // ----------------------------------------------- budgets list screen
    __simulateBudgetsFailure(true);
    await renderApp("/budgets");
    await waitFor(
      () => includes("Couldn't load budgets"),
      "budgets error state",
    );
    ok(
      includes("Unable to load budgets. Please try again.") &&
        Boolean(findButton("Try again")),
      "budgets error message and retry button render",
    );
    __simulateBudgetsFailure(false);
    ok(await clickAndSettle(findButton("Try again"), 100), "retry budgets fetch");
    await waitFor(
      () => includes("Dec 2026 overview") && includes("LKR 47,000.00"),
      "budgets load after retry",
    );
    ok(true, "budgets screen renders after retry");

    await waitFor(() => includes("Dec 2026 overview") && includes("LKR 47,000.00"), "December overview loads");
    ok(true, "December overview loads");
    ok(includes("LKR 47,000.00"), "total limit 47,000");
    ok(includes("LKR 40,100.00"), "total spent 40,100");
    ok(includes("LKR 6,900.00"), "total remaining 6,900");
    ok(includes("1 budget over limit this month."), "over-limit warning shows count 1");

    // Status badges
    ok(includes("Approaching limit"), "approaching badge present");
    ok(includes("Over budget"), "over budget badge present");
    ok(includes("On track"), "on track badge present");

    // Warning copy
    ok(includes("approaching the LKR 15,000 limit"), "approaching warning copy");
    ok(includes("exceeds the LKR 4,000 limit"), "over-budget warning copy");

    // Budget history section exists
    ok(includes("Budget history"), "budget history section renders");

    // Edit flow: open the first budget's dialog (Food), raise the limit.
    const approachingBefore = count("Approaching limit");
    ok(await clickAndSettle(findButtonInCard("Food", "Edit budget"), 400), "edit dialog opens");
    await waitFor(() => !!query('[role="dialog"]'), "edit dialog is visible");
    ok(includes("Edit Food budget"), "edit dialog titled for Food");
    setInputValue("#edit-amount", "0", "edit amount");
    ok(await clickAndSettle(findButton("Save changes"), 300), "submit invalid edit");
    await waitFor(
      () => includes("Budget amount must be greater than 0"),
      "edit amount validation",
    );
    ok(query('[role="dialog"]') !== null, "invalid edit keeps dialog open");
    setInputValue("#edit-amount", "20000", "edit amount");
    ok(await clickAndSettle(findButton("Save changes"), 600), "save edit clickable");
    await waitFor(
      () =>
        query('[role="dialog"]') === null &&
        includes("LKR 20,000.00") &&
        count("Approaching limit") === approachingBefore - 1,
      "edited Food budget refreshes",
    );
    ok(true, "edit dialog closes after save");
    ok(includes("LKR 20,000.00"), "edited Food limit updates to 20,000");
    ok(
      count("Approaching limit") === approachingBefore - 1,
      `approaching count drops by 1 (${approachingBefore} -> ${count("Approaching limit")})`,
    );

    // Create flow: new Other budget for December.
    ok(await clickAndSettle(findButton("New budget"), 400), "new budget button");
    await waitFor(() => includes("New budget") && includes("Spending category"), "new budget form");
    ok(includes("Simulated"), "create form is labelled simulated");
    setSelectValue("#category", "Other", "category");
    setInputValue("#amount", "5000", "amount");
    ok(await clickAndSettle(findButton("Create budget"), 700), "create clickable");
    await waitFor(() => win.location.pathname === "/budgets" && includes("Other"), "returns to list with new budget");
    ok(true, "create returns to list with 'Other' budget");

    // Validation: empty category shows an error.
    ok(await clickAndSettle(findButton("New budget"), 400), "new budget button again");
    await waitFor(() => includes("New budget"), "new budget form again");
    ok(await clickAndSettle(findButton("Create budget"), 300), "submit empty form");
    await waitFor(() => includes("Select a spending category"), "category validation error");
    ok(true, "empty category shows validation error");

    // Duplicate guard: Food / 2026-12 already exists.
    setSelectValue("#category", "Food", "category");
    setInputValue("#amount", "10000", "amount");
    ok(await clickAndSettle(findButton("Create budget"), 700), "submit duplicate");
    await waitFor(() => includes("already exists"), "duplicate error shown");
    ok(true, "duplicate category+month rejected with message");
    ok(win.location.pathname === "/budgets/new", "stays on create page after error");

    // ----------------------------------------------- navigation (sidebar)
    await renderApp("/dashboard");
    await waitFor(() => !!doc.querySelector('nav[aria-label="Primary"] a[href="/budgets"]'), "sidebar shows Budgets link");
    ok(true, "sidebar shows the Budgets link");
    ok(
      await clickAndSettle(doc.querySelector('nav[aria-label="Primary"] a[href="/budgets"]') as HTMLElement, 700),
      "sidebar budgets link clickable",
    );
    await waitFor(() => win.location.pathname === "/budgets" && includes("Budget Management"), "sidebar opens budgets");
    ok(true, "sidebar link opens the budgets screen");

    // mobile drawer
    await clickAndSettle(query<HTMLButtonElement>('button[aria-label="Open navigation menu"]'), 200);
    await waitFor(() => !!doc.querySelector('[role="dialog"]'), "mobile drawer opens");
    ok(!!doc.querySelector('[role="dialog"] a[href="/budgets"]'), "mobile drawer lists Budgets");
    await clickAndSettle(query<HTMLButtonElement>('button[aria-label="Close navigation menu"]'), 200);

    // ----------------------------------------------- legacy route redirect
    await renderApp("/dashboard/budgets");
    await waitFor(() => win.location.pathname === "/budgets" && includes("Budget Management"), "/dashboard/budgets redirects");
    ok(true, "legacy /dashboard/budgets redirects to /budgets");

    // ------------------------------------------------------------- summary
    const passed = results.filter((r) => r.passed).length;
    console.log("\nBudgets smoke tests\n");
    for (const r of results) {
      console.log(`  ${r.passed ? "✓" : "✗"} ${r.name}${r.passed ? "" : ` — ${r.error}`}`);
    }
    console.log(`\n${passed}/${results.length} passed`);
    if (passed !== results.length) process.exitCode = 1;
  } catch (error) {
    console.error("Budgets smoke crashed:", error);
    const passed = results.filter((r) => r.passed).length;
    console.log(`\n${passed}/${results.length} passed before crash`);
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
