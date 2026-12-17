/** Shared types for the customer dashboard module. */

export type TrendTone = "positive" | "negative" | "neutral";

export interface SummaryCardData {
  id: string;
  label: string;
  /** Pre-formatted display value, e.g. "LKR 1,250,000.00". */
  value: string;
  changeLabel: string;
  tone: TrendTone;
}

export type AccountType = "Savings" | "Current";

export interface BankAccount {
  id: string;
  name: string;
  type: AccountType;
  /** Masked number, e.g. "•••• 4821". */
  maskedNumber: string;
  /** Available balance in LKR. */
  balance: number;
}

export interface MonthlyFinancialPoint {
  /** Short month label, e.g. "Jul". */
  month: string;
  income: number;
  expenses: number;
}

export type TransactionStatus = "completed" | "pending" | "failed";
export type TransactionDirection = "credit" | "debit";

export interface Transaction {
  id: string;
  description: string;
  category: string;
  /** ISO date (yyyy-mm-dd). */
  date: string;
  /** Always a positive amount; direction is explicit. */
  amount: number;
  direction: TransactionDirection;
  status: TransactionStatus;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  /** Relative time label, e.g. "2 min ago". */
  time: string;
  /** Route opened when the notification is clicked. */
  route: string;
  read: boolean;
}

export interface DashboardCustomer {
  firstName: string;
  fullName: string;
  initials: string;
  email: string;
  tier: string;
}

/** Data loaded by the dashboard overview query. */
export interface DashboardOverview {
  summary: SummaryCardData[];
  accounts: BankAccount[];
  chartData: MonthlyFinancialPoint[];
  transactions: Transaction[];
}
