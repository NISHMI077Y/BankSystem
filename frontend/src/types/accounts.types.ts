/** Shared types for the account management module. */

import type { Transaction } from "./dashboard.types";

/** A transaction scoped to a specific account. */
export interface AccountTransaction extends Transaction {
  accountId: string;
}

export type StatementStatus = "available" | "processing";

export interface Statement {
  id: string;
  accountId: string;
  /** ISO month, e.g. "2026-12". */
  month: string;
  /** Display label, e.g. "December 2026". */
  period: string;
  openingBalance: number;
  closingBalance: number;
  totalCredits: number;
  totalDebits: number;
  transactionCount: number;
  status: StatementStatus;
}

export type AccountTypeFilter = "all" | "savings" | "current";
export type ActivityTypeFilter = "all" | "credit" | "debit";
export type ActivityStatusFilter = "all" | "completed" | "pending" | "failed";
