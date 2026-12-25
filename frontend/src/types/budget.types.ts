/** Shared types for the budget management module. */

export interface Budget {
  id: string;
  /** Expense category this budget covers (analytics category set). */
  category: string;
  /** ISO month, e.g. "2026-12". */
  month: string;
  /** Monthly limit in LKR. */
  limit: number;
  /** ISO date the budget was created (simulated). */
  createdAt: string;
}

export type BudgetStatus = "on-track" | "approaching" | "over";

/** Status thresholds: ≥80% approaching, ≥100% over budget. */
export interface BudgetEvaluation {
  spent: number;
  remaining: number;
  /** Spend / limit × 100, rounded to 1 decimal. */
  percent: number;
  status: BudgetStatus;
}
