import "../tests/setup-dom.ts";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "@/App";
import { ANALYTICS_MONTHS } from "@/mocks/analytics.mock";
import { MOCK_DASHBOARD_OVERVIEW } from "@/mocks/dashboard.mock";
import { ASSISTANT_SUGGESTED_QUESTIONS } from "@/mocks/assistant.mock";
import {
  categoryTotals,
  monthExpenses,
  monthLongLabel,
  monthOverMonth,
  summarize,
} from "@/lib/analytics";
import { formatLKR } from "@/lib/format";
import {
  __simulateAssistantFailure,
  createMockAssistantResponse,
} from "@/services/assistant.service";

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
function findButtonByLabel(label: string): HTMLButtonElement | null {
  return query<HTMLButtonElement>(`button[aria-label="${label}"]`);
}
function messageRoles(): string[] {
  return queryAll("[data-message-role]").map(
    (element) => element.getAttribute("data-message-role") ?? "",
  );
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

function setTextareaValue(value: string): void {
  const textarea = query<HTMLTextAreaElement>("#assistant-message");
  if (!textarea) throw new Error("Assistant message input not found");
  const setter = Object.getOwnPropertyDescriptor(
    win.HTMLTextAreaElement.prototype,
    "value",
  )!.set!;
  act(() => {
    setter.call(textarea, value);
    textarea.dispatchEvent(new win.Event("input", { bubbles: true }));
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
  const months = [...ANALYTICS_MONTHS].sort((a, b) =>
    a.month.localeCompare(b.month),
  );
  const latest = months[months.length - 1];
  const latestLabel = monthLongLabel(latest.month);
  const expenses = monthExpenses(latest);
  const summary = summarize([latest]);
  const top = categoryTotals([latest])[0];
  const comparison = monthOverMonth(months.slice(-2));
  const totalBalance = MOCK_DASHBOARD_OVERVIEW.accounts.reduce(
    (sum, account) => sum + account.balance,
    0,
  );

  const balance = createMockAssistantResponse("What is my current balance?");
  ok(
    balance.intent === "balance" &&
      balance.message.includes(formatLKR(totalBalance)) &&
      MOCK_DASHBOARD_OVERVIEW.accounts.every((account) =>
        balance.message.includes(formatLKR(account.balance)),
      ),
    "balance answer is calculated from account mocks",
  );

  const spending = createMockAssistantResponse(
    "How much did I spend this month?",
  );
  ok(
    spending.intent === "monthly-spending" &&
      spending.message.includes(latestLabel) &&
      spending.message.includes(formatLKR(expenses)) &&
      comparison !== null &&
      spending.message.includes(`${Math.abs(comparison.percent)}%`),
    "monthly spending answer uses analytics totals and comparison",
  );

  const category = createMockAssistantResponse(
    "Which category has the highest spending?",
  );
  ok(
    category.intent === "highest-category" &&
      category.message.includes(top.category) &&
      category.message.includes(formatLKR(top.amount)) &&
      category.message.includes(`${top.percent}%`),
    "highest category answer uses category totals",
  );

  const monthlySummary = createMockAssistantResponse(
    "Summarise my monthly expenses.",
  );
  ok(
    monthlySummary.intent === "monthly-summary" &&
      monthlySummary.message.includes(formatLKR(summary.income)) &&
      monthlySummary.message.includes(formatLKR(summary.expenses)) &&
      monthlySummary.message.includes(formatLKR(summary.net)) &&
      monthlySummary.message.includes(`${summary.savingsRate}%`),
    "monthly summary reconciles income, expenses, net, and savings rate",
  );

  const savings = createMockAssistantResponse(
    "How can I improve my savings?",
  );
  ok(
    savings.intent === "savings" &&
      savings.message.includes("informational suggestion") &&
      savings.message.includes("cannot make transfers"),
    "savings answer is informational and transaction-safe",
  );

  const refusal = createMockAssistantResponse(
    "Can you transfer money for me?",
  );
  ok(
    refusal.intent === "transaction-refusal" &&
      refusal.message.includes("cannot execute banking transactions"),
    "transaction requests are refused by the assistant",
  );

  const fallback = createMockAssistantResponse("Tell me something unrelated");
  ok(
    fallback.intent === "fallback" &&
      fallback.message.includes("informational suggestions only"),
    "unsupported questions receive a safe fallback",
  );
}

async function main(): Promise<void> {
  try {
    runCalculationChecks();
    __simulateAssistantFailure(false);
    await renderApp("/assistant");
    await waitFor(
      () => includes("AI Banking Assistant") && includes("Start a conversation"),
      "assistant empty state",
    );
    ok(true, "/assistant renders the empty chat state");
    ok(
      ASSISTANT_SUGGESTED_QUESTIONS.every((question) =>
        Boolean(findButton(question)),
      ),
      "all five suggested questions render",
    );
    ok(
      includes("not guaranteed financial advice") &&
        includes("cannot execute banking transactions"),
      "informational and transaction safety disclaimers render",
    );

    // Empty input is validated without creating a transcript entry.
    ok(await clickAndSettle(findButtonByLabel("Send message")), "send empty input");
    await waitFor(
      () => includes("Enter a question before sending."),
      "empty input validation",
    );
    ok(messageRoles().length === 0, "empty input does not add a message");

    // Custom input, customer bubble, typing state, and assistant response.
    setTextareaValue("What is my current balance?");
    ok(
      await clickAndSettle(findButtonByLabel("Send message")),
      "send custom balance question",
    );
    ok(
      messageRoles().join(",") === "customer" &&
        Boolean(query('[data-testid="assistant-typing"]')),
      "customer bubble and typing indicator appear immediately",
    );
    await waitFor(
      () =>
        messageRoles().join(",") === "customer,assistant" &&
        !query('[data-testid="assistant-typing"]'),
      "balance response completes",
    );
    ok(includes(formatLKR(1250000)), "balance response shows total LKR balance");
    ok(
      query<HTMLInputElement>("#assistant-message")?.value === "",
      "composer clears after sending",
    );

    // Every suggested question sends directly and appends to the transcript.
    const suggestedExpectations: Array<{
      question: string;
      text: string;
    }> = [
      {
        question: "How much did I spend this month?",
        text: formatLKR(72500),
      },
      {
        question: "Which category has the highest spending?",
        text: "Housing",
      },
      {
        question: "Summarise my monthly expenses.",
        text: formatLKR(112500),
      },
      {
        question: "How can I improve my savings?",
        text: "informational suggestion",
      },
    ];
    for (const expectation of suggestedExpectations) {
      const before = messageRoles().length;
      ok(
        await clickAndSettle(findButton(expectation.question)),
        `send suggested question: ${expectation.question}`,
      );
      await waitFor(
        () =>
          messageRoles().length === before + 2 &&
          !query('[data-testid="assistant-typing"]'),
        `response for ${expectation.question}`,
      );
      ok(
        includes(expectation.text),
        `suggested answer contains ${expectation.text}`,
      );
    }
    ok(
      messageRoles().filter((role) => role === "customer").length === 5 &&
        messageRoles().filter((role) => role === "assistant").length === 5,
      "conversation history preserves all customer and assistant messages",
    );
    ok(
      Boolean(query('ol[aria-label="Conversation history"]')),
      "conversation history has an accessible transcript",
    );

    // Clear returns to the empty state and removes the transcript.
    ok(
      await clickAndSettle(findButtonByLabel("Clear conversation")),
      "clear conversation",
    );
    await waitFor(
      () => includes("Start a conversation") && messageRoles().length === 0,
      "cleared conversation empty state",
    );
    ok(true, "clear conversation removes history and restores empty state");

    // Failure keeps the customer message and offers a non-duplicating retry.
    __simulateAssistantFailure(true);
    setTextareaValue("How much did I spend this month?");
    await clickAndSettle(findButtonByLabel("Send message"));
    await waitFor(
      () => includes("The assistant is temporarily unavailable.") &&
        Boolean(findButton("Retry")),
      "assistant failure and retry state",
    );
    ok(
      messageRoles().join(",") === "customer" &&
        !query('[data-testid="assistant-typing"]'),
      "failed request keeps customer message and stops typing",
    );
    __simulateAssistantFailure(false);
    ok(await clickAndSettle(findButton("Retry")), "retry failed assistant request");
    await waitFor(
      () =>
        messageRoles().join(",") === "customer,assistant" &&
        !query('[data-testid="assistant-typing"]'),
      "retry response completes",
    );
    ok(
      messageRoles().filter((role) => role === "customer").length === 1 &&
        includes(formatLKR(72500)),
      "retry adds one assistant response without duplicating customer message",
    );

    // Transaction intent is answered with a refusal, never a navigation/action.
    setTextareaValue("Can you transfer money for me?");
    await clickAndSettle(findButtonByLabel("Send message"));
    await waitFor(
      () => messageRoles().length === 4 && includes("cannot execute banking transactions"),
      "transaction refusal response",
    );
    ok(
      win.location.pathname === "/assistant" &&
        includes("Please use the relevant banking screen yourself"),
      "assistant does not execute or navigate to a banking transaction",
    );

    // Enter sends; Shift+Enter remains available for multiline input.
    setTextareaValue("hello");
    const textarea = query<HTMLTextAreaElement>("#assistant-message")!;
    await act(async () => {
      textarea.dispatchEvent(
        new win.KeyboardEvent("keydown", {
          key: "Enter",
          bubbles: true,
          cancelable: true,
        }),
      );
      await sleep(0);
    });
    await waitFor(
      () => messageRoles().length === 6 && includes("Hello!"),
      "Enter key sends message",
    );
    ok(true, "Enter key sends the message");

    // Sidebar and legacy route compatibility.
    await renderApp("/dashboard");
    await waitFor(
      () => Boolean(doc.querySelector('nav[aria-label="Primary"] a[href="/assistant"]')),
      "sidebar assistant link",
    );
    ok(true, "sidebar shows the AI Assistant link");
    ok(
      await clickAndSettle(
        doc.querySelector('nav[aria-label="Primary"] a[href="/assistant"]'),
        100,
      ),
      "click sidebar assistant link",
    );
    await waitFor(
      () => win.location.pathname === "/assistant" && includes("AI Banking Assistant"),
      "sidebar opens assistant",
    );
    ok(true, "sidebar link opens /assistant");

    await clickAndSettle(
      query<HTMLButtonElement>('button[aria-label="Open navigation menu"]'),
      100,
    );
    await waitFor(() => Boolean(query('[role="dialog"]')), "mobile drawer opens");
    ok(
      Boolean(doc.querySelector('[role="dialog"] a[href="/assistant"]')),
      "mobile drawer lists AI Assistant",
    );
    await clickAndSettle(
      query<HTMLButtonElement>('button[aria-label="Close navigation menu"]'),
      100,
    );

    await renderApp("/dashboard/assistant");
    await waitFor(
      () => win.location.pathname === "/assistant" && includes("AI Banking Assistant"),
      "legacy assistant redirect",
    );
    ok(true, "legacy /dashboard/assistant redirects to /assistant");

    // Mobile viewport keeps the composer and suggested prompts available.
    Object.defineProperty(win, "innerWidth", {
      configurable: true,
      value: 375,
    });
    await renderApp("/assistant");
    await waitFor(() => includes("Start a conversation"), "mobile assistant render");
    ok(
      Boolean(query<HTMLTextAreaElement>("#assistant-message")) &&
        Boolean(findButtonByLabel("Send message")) &&
        ASSISTANT_SUGGESTED_QUESTIONS.every((question) =>
          Boolean(findButton(question)),
        ),
      "mobile chat controls and suggested questions remain available",
    );

    const passed = results.filter((result) => result.passed).length;
    console.log("\nAssistant smoke tests\n");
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
    console.error("Assistant smoke crashed:", error);
    const passed = results.filter((result) => result.passed).length;
    console.log(`\n${passed}/${results.length} passed before crash`);
    process.exitCode = 1;
  } finally {
    __simulateAssistantFailure(false);
    await act(async () => {
      root?.unmount();
    });
    await sleep(100);
    process.exit(process.exitCode ?? 0);
  }
}

await main();
