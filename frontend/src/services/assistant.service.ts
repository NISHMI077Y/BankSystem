/**
 * ⚠️ MOCK assistant service.
 *
 * This is a transport-neutral service abstraction for the chat UI. The current
 * implementation is deliberately rule-based and deterministic: it reads the
 * existing fictional dashboard, analytics, and savings mocks and calculates
 * answers in the browser. It does not call an LLM, contain an API key, or have
 * any banking-transaction capability.
 *
 * To integrate Spring Boot later, replace the implementation behind
 * `assistantService` with an HTTP adapter using the same request/response
 * types. Keep credentials and LLM keys on the backend.
 */

import { z } from "zod";
import { ANALYTICS_MONTHS } from "@/mocks/analytics.mock";
import type { AnalyticsMonth } from "@/mocks/analytics.mock";
import { MOCK_DASHBOARD_OVERVIEW } from "@/mocks/dashboard.mock";
import { MOCK_SAVINGS_GOALS } from "@/mocks/savings.mock";
import {
  categoryTotals,
  monthExpenses,
  monthLongLabel,
  monthOverMonth,
  summarize,
} from "@/lib/analytics";
import { formatLKR } from "@/lib/format";
import type {
  AssistantRequest,
  AssistantResponse,
} from "@/types/assistant.types";

const MOCK_LATENCY_MS = 650;

/** Zod schema shared by the composer and the mock transport. */
export const assistantMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Enter a question before sending.")
    .max(500, "Keep your message to 500 characters or less"),
});
export type AssistantMessageFormValues = z.infer<
  typeof assistantMessageSchema
>;

/** Public service contract used by the UI and by a future API adapter. */
export interface AssistantService {
  sendMessage(request: AssistantRequest): Promise<AssistantResponse>;
}

let simulateFailure = false;

/** Test-only hook: make assistant requests fail so retry can be exercised. */
export function __simulateAssistantFailure(next: boolean): void {
  simulateFailure = next;
}

const delay = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function latestMonth(): AnalyticsMonth {
  return [...ANALYTICS_MONTHS].sort((a, b) =>
    a.month.localeCompare(b.month),
  )[ANALYTICS_MONTHS.length - 1];
}

function comparisonForLatestMonth() {
  const months = [...ANALYTICS_MONTHS].sort((a, b) =>
    a.month.localeCompare(b.month),
  );
  return monthOverMonth(months.slice(-2));
}

function latestTopCategory() {
  return categoryTotals([latestMonth()])[0];
}

function goalProgress(goal: (typeof MOCK_SAVINGS_GOALS)[number]): number {
  if (goal.targetAmount <= 0) return 0;
  return Math.min(
    100,
    Math.round((goal.currentAmount / goal.targetAmount) * 1000) / 10,
  );
}

/**
 * Build a deterministic answer without network or AI. Exported separately so
 * the calculation rules can be tested without waiting for mock latency.
 */
export function createMockAssistantResponse(
  input: string,
): AssistantResponse {
  const question = input.trim();
  const normalized = question.toLowerCase();

  if (/^(hi|hello|hey)\b/.test(normalized)) {
    return {
      intent: "greeting",
      message:
        "Hello! I can help you explore your fictional NEXUS BANK balance, spending, and savings information. What would you like to know?",
    };
  }

  // The assistant is informational only. Never turn a request into a transfer,
  // payment, withdrawal, account change, or other banking action.
  if (
    /\b(transfer|send|pay|payment|withdraw|deposit|delete|close|transaction)\b/i.test(
      question,
    )
  ) {
    return {
      intent: "transaction-refusal",
      message:
        "I can provide information only and cannot execute banking transactions or change your accounts. Please use the relevant banking screen yourself. I can still help with balance, spending, or savings information.",
    };
  }

  const currentMonth = latestMonth();
  const currentLabel = monthLongLabel(currentMonth.month);
  const currentExpenses = monthExpenses(currentMonth);
  const topCategory = latestTopCategory();
  const isSummaryRequest = /summari[sz]|summary|overview|breakdown/i.test(
    question,
  );

  if (/\b(balance|balances)\b/i.test(question)) {
    const accounts = MOCK_DASHBOARD_OVERVIEW.accounts;
    const totalBalance = accounts.reduce(
      (sum, account) => sum + account.balance,
      0,
    );
    const accountLines = accounts
      .map(
        (account) =>
          `${account.name}: ${formatLKR(account.balance)}`,
      )
      .join("\n");
    return {
      intent: "balance",
      message: `Your total simulated balance is ${formatLKR(totalBalance)} across ${accounts.length} accounts.\n${accountLines}\n\nThese are fictional demo balances.`,
    };
  }

  if (
    /\b(spend|spent|spending|expenses|expense)\b/i.test(question) &&
    /\b(month|monthly|this month)\b/i.test(question) &&
    !isSummaryRequest &&
    !/\b(category|categories|highest|largest)\b/i.test(question)
  ) {
    const comparison = comparisonForLatestMonth();
    const comparisonText = comparison
      ? ` That is ${comparison.delta >= 0 ? "up" : "down"} ${formatLKR(Math.abs(comparison.delta))} (${Math.abs(comparison.percent)}%) from ${comparison.previousLabel}.`
      : "";
    return {
      intent: "monthly-spending",
      message: `In ${currentLabel}, your simulated spending was ${formatLKR(currentExpenses)}.${comparisonText} This uses the latest month in the demo dataset.`,
    };
  }

  if (
    /\b(category|categories|highest|largest|top)\b/i.test(question) &&
    /\b(spend|spending|expense|expenses)\b/i.test(question)
  ) {
    if (!topCategory) {
      return {
        intent: "highest-category",
        message: `There is no spending category data for ${currentLabel}.`,
      };
    }
    return {
      intent: "highest-category",
      message: `${topCategory.category} was your highest spending category in ${currentLabel} at ${formatLKR(topCategory.amount)} (${topCategory.percent}% of total expenses).`,
    };
  }

  if (isSummaryRequest) {
    const summary = summarize([currentMonth]);
    const comparison = comparisonForLatestMonth();
    const comparisonText = comparison
      ? ` Spending ${comparison.delta >= 0 ? "increased" : "decreased"} by ${formatLKR(Math.abs(comparison.delta))} (${Math.abs(comparison.percent)}%) from ${comparison.previousLabel}.`
      : "";
    return {
      intent: "monthly-summary",
      message: `${currentLabel} summary\nIncome: ${formatLKR(summary.income)}\nExpenses: ${formatLKR(summary.expenses)}\nNet after expenses: ${formatLKR(summary.net)}\nSavings rate: ${summary.savingsRate}%${comparisonText ? `\n${comparisonText.trim()}` : ""}\n\n${topCategory ? `${topCategory.category} was the largest category at ${formatLKR(topCategory.amount)} (${topCategory.percent}%).` : "No category data is available."}`,
    };
  }

  if (/\b(savings|save|improve)\b/i.test(question)) {
    const summary = summarize([currentMonth]);
    const goal = MOCK_SAVINGS_GOALS.find(
      (item) => item.currentAmount < item.targetAmount,
    );
    const goalText = goal
      ? ` Your ${goal.name} goal is ${goalProgress(goal)}% funded (${formatLKR(goal.currentAmount)} of ${formatLKR(goal.targetAmount)}).`
      : "";
    return {
      intent: "savings",
      message: `A possible way to improve your savings is to review ${topCategory ? `${topCategory.category} spending` : "your largest expense category"} and choose a contribution you want to make yourself in the Savings Goals screen.${goalText}\n\nFor context, ${currentLabel} income was ${formatLKR(summary.income)} and expenses were ${formatLKR(summary.expenses)}, leaving ${formatLKR(summary.net)}. This is an informational suggestion, not guaranteed financial advice. The assistant cannot make transfers or change accounts.`,
    };
  }

  return {
    intent: "fallback",
    message:
      "I can answer questions about your simulated balance, monthly spending, spending categories, expense summaries, and savings goals. I provide informational suggestions only and cannot execute banking transactions.",
  };
}

/** Mock implementation behind the transport-neutral service contract. */
export async function sendAssistantMessage(
  request: AssistantRequest,
): Promise<AssistantResponse> {
  await delay(MOCK_LATENCY_MS);
  if (simulateFailure) {
    throw new Error("The assistant is temporarily unavailable. Please try again.");
  }

  const parsed = assistantMessageSchema.safeParse({
    message: request.message,
  });
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? "Enter a question before sending.",
    );
  }

  return createMockAssistantResponse(parsed.data.message);
}

/**
 * UI-facing service instance. A future Spring Boot implementation can replace
 * this object without changing components or message state management.
 */
export const assistantService: AssistantService = {
  sendMessage: sendAssistantMessage,
};
