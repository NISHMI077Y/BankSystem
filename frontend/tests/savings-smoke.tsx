import "../tests/setup-dom.ts";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "@/App";
import { MOCK_SAVINGS_GOALS } from "@/mocks/savings.mock";
import {
  contributionSchema,
  evaluateGoal,
  savingsGoalSchema,
  __simulateSavingsFailure,
} from "@/services/savings.service";
import type { SavingsGoal } from "@/types/savings.types";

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
function findDialogButton(text: string): HTMLButtonElement | null {
  return (
    queryAll('[role="dialog"] button').find(
      (button) => button.textContent?.trim() === text,
    ) ?? null
  );
}
function findButtonInCard(
  cardLabel: string,
  buttonText: string,
): HTMLButtonElement | null {
  return (
    queryAll("button").find((button) => {
      if (button.textContent?.trim() !== buttonText) return false;
      let node: HTMLElement | null = button.parentElement;
      for (let index = 0; index < 12 && node; index += 1) {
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
async function clickAndSettle(
  element: HTMLElement | null,
  settleMs = 600,
): Promise<boolean> {
  if (!element) return false;
  await act(async () => {
    element.click();
    if (settleMs > 0) await sleep(settleMs);
  });
  return true;
}
function setInputValue(
  selector: string,
  value: string,
  label: string,
): void {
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

function runCalculationChecks(): void {
  // Every seeded current amount must reconcile with its contribution history.
  for (const goal of MOCK_SAVINGS_GOALS) {
    const total = goal.contributions.reduce(
      (sum, contribution) => sum + contribution.amount,
      0,
    );
    ok(
      total === goal.currentAmount,
      `${goal.name} contributions reconcile (${total})`,
    );
  }

  const emergency = MOCK_SAVINGS_GOALS.find(
    (goal) => goal.id === "goal-1",
  )!;
  const japan = MOCK_SAVINGS_GOALS.find((goal) => goal.id === "goal-2")!;
  const laptop = MOCK_SAVINGS_GOALS.find((goal) => goal.id === "goal-3")!;
  ok(
    evaluateGoal(emergency).percent === 40 &&
      evaluateGoal(emergency).status === "in-progress",
    "Emergency fund is 40% in progress",
  );
  ok(
    evaluateGoal(japan).percent === 91.7 &&
      evaluateGoal(japan).status === "almost",
    "Japan trip is 91.7% and almost there",
  );
  ok(
    evaluateGoal(laptop).percent === 100 &&
      evaluateGoal(laptop).status === "completed",
    "New laptop is complete",
  );
  const overfunded: SavingsGoal = {
    ...emergency,
    currentAmount: emergency.targetAmount + 1000,
  };
  ok(
    evaluateGoal(overfunded).percent === 100 &&
      evaluateGoal(overfunded).status === "completed",
    "overfunded goals display progress capped at 100%",
  );

  const valid = savingsGoalSchema.safeParse({
    name: "Home deposit",
    targetAmount: "1000000",
    currentAmount: "",
    targetDate: "2030-01-31",
  });
  ok(valid.success, "blank optional current savings is accepted as zero");
  const pastDate = savingsGoalSchema.safeParse({
    name: "Home deposit",
    targetAmount: "1000000",
    currentAmount: "0",
    targetDate: "2000-01-01",
  });
  ok(!pastDate.success, "past target dates are rejected");
  ok(
    !contributionSchema.safeParse({ amount: "" }).success,
    "empty contributions are rejected",
  );
  ok(
    contributionSchema.safeParse({ amount: "10000.50" }).success,
    "decimal LKR contributions are accepted",
  );
}

async function main(): Promise<void> {
  try {
    runCalculationChecks();

    // Exercise the shared query error card before the first successful load.
    __simulateSavingsFailure(true);
    await renderApp("/savings");
    await waitFor(
      () => includes("Couldn't load savings goals"),
      "savings error state",
    );
    ok(
      includes("Unable to load savings goals. Please try again.") &&
        Boolean(findButton("Try again")),
      "savings error message and retry button render",
    );
    __simulateSavingsFailure(false);
    ok(await clickAndSettle(findButton("Try again"), 100), "retry savings fetch");
    await waitFor(
      () => includes("Japan trip") && includes("Emergency fund"),
      "savings goals load after retry",
    );
    ok(true, "savings goals load after retry");

    // Seeded list, ordering, LKR values and progress indicators.
    ok(includes("3 goals · 1 reached"), "goal count and completed count");
    ok(includes("Total saved: LKR 902,500.00"), "total savings in LKR");
    ok(includes("LKR 412,500.00"), "Japan trip current savings");
    ok(includes("LKR 240,000.00"), "Emergency fund current savings");
    ok(includes("LKR 250,000.00"), "New laptop current savings");
    ok(includes("91.7% saved"), "Japan trip progress percentage");
    ok(includes("40% saved"), "Emergency fund progress percentage");
    ok(includes("100% saved"), "completed goal progress percentage");
    ok(includes("Almost there"), "almost-there status");
    ok(includes("In progress"), "in-progress status");
    ok(includes("Goal reached"), "completion status");

    const bodyText = doc.body.textContent ?? "";
    ok(
      bodyText.indexOf("Japan trip") < bodyText.indexOf("Emergency fund") &&
        bodyText.indexOf("Emergency fund") < bodyText.indexOf("New laptop"),
      "completed goals are sorted last",
    );
    const progressValue = (name: string): string | null =>
      query(`[aria-label="${name} progress"]`)?.getAttribute("aria-valuenow") ??
      null;
    ok(progressValue("Japan trip") === "91.7", "Japan trip progressbar ARIA value");
    ok(progressValue("Emergency fund") === "40", "Emergency fund progressbar ARIA value");
    ok(progressValue("New laptop") === "100", "completed goal progressbar ARIA value");

    // Contribution validation, cancel, and a successful simulated deposit.
    ok(
      await clickAndSettle(
        findButtonInCard("Emergency fund", "Add contribution"),
        300,
      ),
      "open Emergency fund contribution dialog",
    );
    await waitFor(
      () => includes("Add contribution to Emergency fund"),
      "contribution dialog opens",
    );
    ok(true, "contribution dialog opens with goal name");
    ok(await clickAndSettle(findDialogButton("Cancel"), 200), "cancel contribution");
    await waitFor(() => !query('[role="dialog"]'), "contribution dialog cancels");
    ok(true, "cancel closes the contribution dialog without changes");

    ok(
      await clickAndSettle(
        findButtonInCard("Emergency fund", "Add contribution"),
        300,
      ),
      "reopen contribution dialog",
    );
    await waitFor(() => Boolean(query('[role="dialog"]')), "contribution dialog reopens");
    ok(
      await clickAndSettle(findDialogButton("Add contribution"), 300),
      "submit empty contribution",
    );
    await waitFor(
      () => includes("Enter a valid amount"),
      "contribution validation error",
    );
    ok(query('[role="dialog"]') !== null, "invalid contribution keeps dialog open");
    setInputValue("#contribution-amount", "10000", "contribution amount");
    ok(
      await clickAndSettle(findDialogButton("Add contribution"), 700),
      "submit valid contribution",
    );
    await waitFor(
      () =>
        !query('[role="dialog"]') &&
        query('[aria-label="Emergency fund progress"]')?.getAttribute(
          "aria-valuenow",
        ) === "41.7" &&
        includes("4 contributions"),
      "contribution updates current savings and progress",
    );
    ok(includes("41.7% saved"), "contribution updates progress percentage");
    ok(includes("4 contributions"), "contribution history count increases");

    // Bring Japan trip to its target and verify the completion state.
    ok(
      await clickAndSettle(
        findButtonInCard("Japan trip", "Add contribution"),
        300,
      ),
      "open Japan trip contribution dialog",
    );
    await waitFor(
      () => includes("Add contribution to Japan trip"),
      "Japan trip dialog opens",
    );
    setInputValue("#contribution-amount", "37500", "Japan contribution");
    ok(
      await clickAndSettle(findDialogButton("Add contribution"), 700),
      "submit Japan trip completion contribution",
    );
    await waitFor(
      () =>
        !query('[role="dialog"]') &&
        findButtonInCard("Japan trip", "Goal reached")?.disabled === true,
      "Japan trip becomes complete",
    );
    ok(true, "goal completion state and disabled contribution button");
    const completedOrder = queryAll('[role="progressbar"][aria-label$=" progress"]').map(
      (element) => element.getAttribute("aria-label")?.replace(" progress", ""),
    );
    ok(
      JSON.stringify(completedOrder) ===
        JSON.stringify(["Emergency fund", "New laptop", "Japan trip"]),
      "newly completed goal moves to the completed section",
    );

    // Create a goal, including validation and an optional blank current amount.
    ok(await clickAndSettle(findButton("New goal"), 400), "open new goal form");
    await waitFor(
      () => win.location.pathname === "/savings/new" && includes("New savings goal"),
      "new goal route",
    );
    ok(true, "/savings/new renders the create form");
    ok(await clickAndSettle(findButton("Create goal"), 300), "submit empty goal form");
    await waitFor(
      () =>
        includes("Enter the goal name") &&
        includes("Enter a valid amount") &&
        includes("Choose a target date"),
      "required goal validation",
    );
    ok(true, "required goal fields show Zod validation errors");
    setInputValue("#goal-name", "Home deposit", "goal name");
    setInputValue("#target-amount", "1000000", "target amount");
    setInputValue("#target-date", "2000-01-01", "target date");
    ok(await clickAndSettle(findButton("Create goal"), 300), "submit past target date");
    await waitFor(
      () => includes("Target date must be today or later"),
      "past target date validation",
    );
    ok(win.location.pathname === "/savings/new", "invalid goal stays on create page");
    setInputValue("#target-date", "2030-01-31", "valid target date");
    // Current savings is intentionally left blank: it must be treated as LKR 0.
    ok(await clickAndSettle(findButton("Create goal"), 700), "create valid goal");
    await waitFor(
      () => win.location.pathname === "/savings" && includes("Home deposit"),
      "created goal appears in list",
    );
    ok(true, "valid goal is created and returns to the list");
    ok(includes("LKR 1,000,000.00"), "new goal target amount in LKR");
    ok(includes("LKR 0.00") && includes("0% saved"), "blank current savings becomes zero");
    ok(
      Boolean(findButtonInCard("Home deposit", "Add contribution")),
      "new goal supports contributions",
    );

    // Sidebar and legacy route compatibility.
    await renderApp("/dashboard");
    await waitFor(
      () => Boolean(doc.querySelector('nav[aria-label="Primary"] a[href="/savings"]')),
      "sidebar savings link",
    );
    ok(true, "sidebar shows the Savings Goals link");
    ok(
      await clickAndSettle(
        doc.querySelector('nav[aria-label="Primary"] a[href="/savings"]'),
        700,
      ),
      "click sidebar savings link",
    );
    await waitFor(
      () => win.location.pathname === "/savings" && includes("Savings Goals"),
      "sidebar opens savings",
    );
    ok(true, "sidebar link opens the savings screen");

    await clickAndSettle(
      query<HTMLButtonElement>('button[aria-label="Open navigation menu"]'),
      200,
    );
    await waitFor(() => Boolean(query('[role="dialog"]')), "mobile drawer opens");
    ok(
      Boolean(doc.querySelector('[role="dialog"] a[href="/savings"]')),
      "mobile drawer lists Savings Goals",
    );
    await clickAndSettle(
      query<HTMLButtonElement>('button[aria-label="Close navigation menu"]'),
      200,
    );

    await renderApp("/dashboard/savings");
    await waitFor(
      () => win.location.pathname === "/savings" && includes("Savings Goals"),
      "legacy savings redirect",
    );
    ok(true, "legacy /dashboard/savings redirects to /savings");

    const passed = results.filter((result) => result.passed).length;
    console.log("\nSavings smoke tests\n");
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
    console.error("Savings smoke crashed:", error);
    const passed = results.filter((result) => result.passed).length;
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
