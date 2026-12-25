/** Shared types for the savings goals module. */

export interface Contribution {
  id: string;
  amount: number;
  /** ISO date of the simulated contribution. */
  date: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  /** Target amount in LKR. */
  targetAmount: number;
  /** Current saved amount in LKR (includes contributions). */
  currentAmount: number;
  /** ISO target date, e.g. "2027-06-30". */
  targetDate: string;
  /** ISO date the goal was created (simulated). */
  createdAt: string;
  contributions: Contribution[];
}

export type GoalStatus = "completed" | "almost" | "in-progress";

export interface GoalEvaluation {
  /** current / target × 100, rounded to 1 decimal (capped at 100 for display). */
  percent: number;
  status: GoalStatus;
}
