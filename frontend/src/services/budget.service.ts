/**
 * ⚠️ MOCK budget service.
 *
 * In-memory budget store with simulated latency. Amounts spent against a
 * budget are derived from the analytics expense matrix — never duplicated
 * here — so usage always reconciles with the spending data. No backend.
 */

import { z } from "zod";
import { ANALYTICS_MONTHS, EXPENSE_CATEGORIES } from "@/mocks/analytics.mock";
import { MOCK_BUDGETS } from "@/mocks/budgets.mock";
import type { Budget, BudgetEvaluation } from "@/types/budget.types";

const MOCK_LATENCY_MS = 500;

const CATEGORY_VALUES = EXPENSE_CATEGORIES as readonly string[];

const amountPattern = /^\d+(\.\d{1,2})?$/;

/** Amount field shared by the create and edit forms. */
const amountField = z
  .string()
  .trim()
  .regex(amountPattern, "Enter a valid budget amount")
  .refine((value) => Number(value) > 0, "Budget amount must be greater than 0");

/** Zod schema for creating a budget (RHF + Zod). */
export const budgetFormSchema = z.object({
  category: z
    .string()
    .refine(
      (value) => CATEGORY_VALUES.includes(value),
      "Select a spending category",
    ),
  month: z.string().regex(/^\d{4}-\d{2}$/, "Choose a month"),
  amount: amountField,
});
export type BudgetFormValues = z.infer<typeof budgetFormSchema>;

/** Zod schema for editing a budget's amount. */
export const budgetEditSchema = z.object({ amount: amountField });
export type BudgetEditValues = z.infer<typeof budgetEditSchema>;

/* ------------------------------ live store ------------------------------ */

let store: Budget[] = MOCK_BUDGETS.map((item) => ({ ...item }));
let nextId = 13;

let simulateFailure = false;

/**
 * Test-only hook: make budget requests fail so the error state can be
 * exercised. Never called by application code.
 */
export function __simulateBudgetsFailure(next: boolean): void {
  simulateFailure = next;
}

const delay = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function assertNotFailing() {
  if (simulateFailure) {
    throw new Error("Unable to load budgets. Please try again.");
  }
}

/**
 * Amount spent against a budget — derived from the analytics expense
 * matrix (single source of truth for spending).
 */
export function getBudgetSpent(budget: Budget): number {
  const month = ANALYTICS_MONTHS.find((entry) => entry.month === budget.month);
  return (
    month?.expenses[budget.category as keyof typeof month.expenses] ?? 0
  );
}

/** Spent, remaining, percent and status for a budget. */
export function evaluateBudget(budget: Budget): BudgetEvaluation {
  const spent = getBudgetSpent(budget);
  const remaining = budget.limit - spent;
  const percent =
    budget.limit > 0 ? Math.round((spent / budget.limit) * 1000) / 10 : 0;
  const status: BudgetEvaluation["status"] =
    percent >= 100 ? "over" : percent >= 80 ? "approaching" : "on-track";
  return { spent, remaining, percent, status };
}

/** All budgets, newest month first then category. */
export async function fetchBudgets(): Promise<Budget[]> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return [...store].sort(
    (a, b) =>
      b.month.localeCompare(a.month) || a.category.localeCompare(b.category),
  );
}

/** Create a budget. Throws when the category is already budgeted that month. */
export async function createBudget(
  input: BudgetFormValues,
): Promise<Budget> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();

  const parsed = budgetFormSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid budget.");
  }
  const values = parsed.data;
  const duplicate = store.find(
    (item) =>
      item.category === values.category && item.month === values.month,
  );
  if (duplicate) {
    throw new Error(
      `A ${values.category} budget already exists for ${values.month}.`,
    );
  }

  const budget: Budget = {
    id: `bud-${nextId++}`,
    category: values.category,
    month: values.month,
    limit: Number(values.amount),
    createdAt: new Date().toISOString().slice(0, 10),
  };
  store = [...store, budget];
  return budget;
}

/** Update a budget's limit. Returns null for an unknown id (mock 404). */
export async function updateBudget(
  budgetId: string,
  input: BudgetEditValues,
): Promise<Budget | null> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();

  const parsed = budgetEditSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid budget.");
  }

  const existing = store.find((item) => item.id === budgetId);
  if (!existing) return null;

  const updated: Budget = { ...existing, limit: Number(parsed.data.amount) };
  store = store.map((item) => (item.id === budgetId ? updated : item));
  return updated;
}
