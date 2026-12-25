/**
 * ⚠️ MOCK savings service.
 *
 * In-memory goal store with simulated latency. Contributions update the
 * goal locally — no real savings product, bank or interest calculation is
 * involved. All values are LKR.
 */

import { z } from "zod";
import { MOCK_SAVINGS_GOALS } from "@/mocks/savings.mock";
import type { GoalEvaluation, SavingsGoal } from "@/types/savings.types";

const MOCK_LATENCY_MS = 500;

const amountPattern = /^\d+(\.\d{1,2})?$/;

const amountField = (label: string, allowZero: boolean) => {
  const field = z.string().trim();
  if (allowZero) {
    // Current savings is optional in the create form; blank means LKR 0.
    return field
      .refine(
        (value) => value === "" || amountPattern.test(value),
        "Enter a valid amount",
      )
      .refine(
        (value) => value === "" || Number(value) >= 0,
        `${label} must be zero or greater`,
      );
  }
  return field
    .regex(amountPattern, "Enter a valid amount")
    .refine((value) => Number(value) > 0, `${label} must be greater than 0`);
};

function startOfToday(): Date {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

/** Zod schema for creating a savings goal (RHF + Zod). */
export const savingsGoalSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter the goal name")
    .max(60, "Name must be 60 characters or less"),
  targetAmount: amountField("Target amount", false),
  currentAmount: amountField("Current savings", true),
  targetDate: z
    .string()
    .min(1, "Choose a target date")
    .refine(
      (value) =>
        /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)),
      "Choose a valid target date",
    )
    .refine(
      (value) => new Date(`${value}T00:00:00`) >= startOfToday(),
      "Target date must be today or later",
    ),
});
export type SavingsGoalFormValues = z.infer<typeof savingsGoalSchema>;

/** Zod schema for a simulated contribution. */
export const contributionSchema = z.object({
  amount: amountField("Contribution", false),
});
export type ContributionValues = z.infer<typeof contributionSchema>;

/* ------------------------------ live store ------------------------------ */

let store: SavingsGoal[] = MOCK_SAVINGS_GOALS.map((item) => ({
  ...item,
  contributions: [...item.contributions],
}));
let nextGoalId = 4;
let nextContributionId = 9;

let simulateFailure = false;

/**
 * Test-only hook: make savings requests fail so the error state can be
 * exercised. Never called by application code.
 */
export function __simulateSavingsFailure(next: boolean): void {
  simulateFailure = next;
}

const delay = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function assertNotFailing() {
  if (simulateFailure) {
    throw new Error("Unable to load savings goals. Please try again.");
  }
}

/** Progress percent + status for a goal. */
export function evaluateGoal(goal: SavingsGoal): GoalEvaluation {
  const percent =
    goal.targetAmount > 0
      ? Math.min(
          100,
          Math.round((goal.currentAmount / goal.targetAmount) * 1000) / 10,
        )
      : 0;
  const status: GoalEvaluation["status"] =
    goal.currentAmount >= goal.targetAmount
      ? "completed"
      : percent >= 90
        ? "almost"
        : "in-progress";
  return { percent, status };
}

/** All goals, soonest target date first (completed goals sorted last). */
export async function fetchSavingsGoals(): Promise<SavingsGoal[]> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return [...store].sort((a, b) => {
    if (
      a.currentAmount >= a.targetAmount &&
      b.currentAmount < b.targetAmount
    )
      return 1;
    if (
      b.currentAmount >= b.targetAmount &&
      a.currentAmount < a.targetAmount
    )
      return -1;
    return a.targetDate.localeCompare(b.targetDate);
  });
}

/** Create a simulated savings goal. */
export async function createSavingsGoal(
  input: SavingsGoalFormValues,
): Promise<SavingsGoal> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();

  const parsed = savingsGoalSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid goal.");
  }
  const values = parsed.data;
  const goal: SavingsGoal = {
    id: `goal-${nextGoalId++}`,
    name: values.name,
    targetAmount: Number(values.targetAmount),
    currentAmount: Number(values.currentAmount),
    targetDate: values.targetDate,
    createdAt: new Date().toISOString().slice(0, 10),
    contributions:
      Number(values.currentAmount) > 0
        ? [
            {
              id: `c-${nextContributionId++}`,
              amount: Number(values.currentAmount),
              date: new Date().toISOString().slice(0, 10),
            },
          ]
        : [],
  };
  store = [...store, goal];
  return goal;
}

/** Add a simulated contribution to a goal. Returns null when unknown. */
export async function addContribution(
  goalId: string,
  input: ContributionValues,
): Promise<SavingsGoal | null> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();

  const parsed = contributionSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid contribution.");
  }

  const existing = store.find((item) => item.id === goalId);
  if (!existing) return null;

  const amount = Number(parsed.data.amount);
  const updated: SavingsGoal = {
    ...existing,
    currentAmount: existing.currentAmount + amount,
    contributions: [
      ...existing.contributions,
      {
        id: `c-${nextContributionId++}`,
        amount,
        date: new Date().toISOString().slice(0, 10),
      },
    ],
  };
  store = store.map((item) => (item.id === goalId ? updated : item));
  return updated;
}
