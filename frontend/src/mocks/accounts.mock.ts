import { MOCK_DASHBOARD_OVERVIEW } from "@/mocks/dashboard.mock";
import type {
  AccountTransaction,
  Statement,
} from "@/types/accounts.types";

/**
 * Fictional data for the account management module.
 * Accounts are shared with the dashboard mock so balances always reconcile
 * (850,000 + 400,000 = 1,250,000 LKR total balance).
 */

/** The two customer accounts (single source of truth: dashboard mock). */
export const MOCK_ACCOUNTS = MOCK_DASHBOARD_OVERVIEW.accounts;

/** Per-account simulated transaction history (Jul–Dec 2026). */
export const MOCK_ACCOUNT_TRANSACTIONS: AccountTransaction[] = [
  // ---- Primary Savings Account (acc-1) ----
  {
    id: "a1-tx-01",
    accountId: "acc-1",
    description: "Salary — Acme Technologies Ltd",
    category: "Income",
    date: "2026-12-01",
    amount: 185000,
    direction: "credit",
    status: "completed",
  },
  {
    id: "a1-tx-02",
    accountId: "acc-1",
    description: "Transfer from Current Account",
    category: "Transfer",
    date: "2026-12-05",
    amount: 50000,
    direction: "credit",
    status: "completed",
  },
  {
    id: "a1-tx-03",
    accountId: "acc-1",
    description: "Cheque deposit — pending clearance",
    category: "Deposit",
    date: "2026-12-10",
    amount: 15000,
    direction: "credit",
    status: "pending",
  },
  {
    id: "a1-tx-04",
    accountId: "acc-1",
    description: "Fixed deposit interest credit",
    category: "Income",
    date: "2026-11-30",
    amount: 4250,
    direction: "credit",
    status: "completed",
  },
  {
    id: "a1-tx-05",
    accountId: "acc-1",
    description: "Online purchase — Daraz",
    category: "Shopping",
    date: "2026-11-28",
    amount: 6400,
    direction: "debit",
    status: "completed",
  },
  {
    id: "a1-tx-06",
    accountId: "acc-1",
    description: "Transfer to Current Account",
    category: "Transfer",
    date: "2026-11-20",
    amount: 30000,
    direction: "debit",
    status: "completed",
  },
  {
    id: "a1-tx-07",
    accountId: "acc-1",
    description: "International wire transfer attempt",
    category: "Transfer",
    date: "2026-11-05",
    amount: 40000,
    direction: "debit",
    status: "failed",
  },
  {
    id: "a1-tx-08",
    accountId: "acc-1",
    description: "Freelance payout — Design studio",
    category: "Income",
    date: "2026-10-15",
    amount: 42500,
    direction: "credit",
    status: "completed",
  },
  {
    id: "a1-tx-09",
    accountId: "acc-1",
    description: "Savings goal auto-deposit",
    category: "Savings",
    date: "2026-10-05",
    amount: 15000,
    direction: "debit",
    status: "completed",
  },
  {
    id: "a1-tx-10",
    accountId: "acc-1",
    description: "ATM withdrawal — Colombo 03",
    category: "Cash",
    date: "2026-09-18",
    amount: 20000,
    direction: "debit",
    status: "completed",
  },
  {
    id: "a1-tx-11",
    accountId: "acc-1",
    description: "Salary — Acme Technologies Ltd",
    category: "Income",
    date: "2026-09-01",
    amount: 180000,
    direction: "credit",
    status: "completed",
  },
  {
    id: "a1-tx-12",
    accountId: "acc-1",
    description: "Savings interest credit",
    category: "Income",
    date: "2026-08-31",
    amount: 3900,
    direction: "credit",
    status: "completed",
  },
  {
    id: "a1-tx-13",
    accountId: "acc-1",
    description: "School fee payment",
    category: "Education",
    date: "2026-07-22",
    amount: 25000,
    direction: "debit",
    status: "completed",
  },

  // ---- Current Account (acc-2) ----
  {
    id: "a2-tx-01",
    accountId: "acc-2",
    description: "Salary — Acme Technologies Ltd",
    category: "Income",
    date: "2026-12-01",
    amount: 185000,
    direction: "credit",
    status: "completed",
  },
  {
    id: "a2-tx-02",
    accountId: "acc-2",
    description: "Electricity bill — CEB",
    category: "Utilities",
    date: "2026-12-16",
    amount: 6200,
    direction: "debit",
    status: "pending",
  },
  {
    id: "a2-tx-03",
    accountId: "acc-2",
    description: "Netflix subscription",
    category: "Entertainment",
    date: "2026-12-14",
    amount: 1990,
    direction: "debit",
    status: "completed",
  },
  {
    id: "a2-tx-04",
    accountId: "acc-2",
    description: "Nihonbashi Restaurant",
    category: "Dining",
    date: "2026-12-13",
    amount: 6800,
    direction: "debit",
    status: "failed",
  },
  {
    id: "a2-tx-05",
    accountId: "acc-2",
    description: "Apartment rent — Monthly",
    category: "Housing",
    date: "2026-12-05",
    amount: 85000,
    direction: "debit",
    status: "completed",
  },
  {
    id: "a2-tx-06",
    accountId: "acc-2",
    description: "Client invoice payment — Studio X",
    category: "Income",
    date: "2026-11-20",
    amount: 120000,
    direction: "credit",
    status: "completed",
  },
  {
    id: "a2-tx-07",
    accountId: "acc-2",
    description: "Credit card payment",
    category: "Finance",
    date: "2026-11-10",
    amount: 35000,
    direction: "debit",
    status: "completed",
  },
  {
    id: "a2-tx-08",
    accountId: "acc-2",
    description: "Water board bill",
    category: "Utilities",
    date: "2026-10-28",
    amount: 3400,
    direction: "debit",
    status: "completed",
  },
  {
    id: "a2-tx-09",
    accountId: "acc-2",
    description: "Client invoice payment — Agency Y",
    category: "Income",
    date: "2026-10-05",
    amount: 95000,
    direction: "credit",
    status: "completed",
  },
  {
    id: "a2-tx-10",
    accountId: "acc-2",
    description: "Office supplies — Nilmini Traders",
    category: "Business",
    date: "2026-09-12",
    amount: 12500,
    direction: "debit",
    status: "completed",
  },
  {
    id: "a2-tx-11",
    accountId: "acc-2",
    description: "Consulting income — Project Falcon",
    category: "Income",
    date: "2026-08-20",
    amount: 80000,
    direction: "credit",
    status: "completed",
  },
  {
    id: "a2-tx-12",
    accountId: "acc-2",
    description: "Internet bill — SLT-Mobitel",
    category: "Utilities",
    date: "2026-07-25",
    amount: 4900,
    direction: "debit",
    status: "completed",
  },
];

const STATEMENT_MONTHS = [
  "2026-07",
  "2026-08",
  "2026-09",
  "2026-10",
  "2026-11",
  "2026-12",
] as const;

const PERIOD_LABELS: Record<string, string> = {
  "2026-07": "July 2026",
  "2026-08": "August 2026",
  "2026-09": "September 2026",
  "2026-10": "October 2026",
  "2026-11": "November 2026",
  "2026-12": "December 2026",
};

/**
 * Builds monthly statements directly from the mock ledger so every figure
 * reconciles: totals match the month's entries (failed entries excluded),
 * each opening balance equals the previous closing balance, and the December
 * closing balance equals the account's available balance. December is still
 * in progress → status "processing" (download disabled in the UI).
 */
function buildStatements(accountId: string, balance: number): Statement[] {
  const posted = MOCK_ACCOUNT_TRANSACTIONS.filter(
    (transaction) =>
      transaction.accountId === accountId && transaction.status !== "failed",
  );

  const statsByMonth = new Map<
    string,
    { credits: number; debits: number; count: number }
  >();
  for (const month of STATEMENT_MONTHS) {
    const entries = posted.filter((transaction) =>
      transaction.date.startsWith(month),
    );
    statsByMonth.set(month, {
      credits: entries
        .filter((entry) => entry.direction === "credit")
        .reduce((sum, entry) => sum + entry.amount, 0),
      debits: entries
        .filter((entry) => entry.direction === "debit")
        .reduce((sum, entry) => sum + entry.amount, 0),
      count: entries.length,
    });
  }

  const net = (month: string) => {
    const stats = statsByMonth.get(month)!;
    return stats.credits - stats.debits;
  };

  const statements: Statement[] = [];
  let closing = balance;

  // Walk backwards from December so the chain ends at the account balance.
  for (let index = STATEMENT_MONTHS.length - 1; index >= 0; index -= 1) {
    const month = STATEMENT_MONTHS[index];
    const stats = statsByMonth.get(month)!;
    const opening = closing - net(month);

    statements.push({
      id: `st-${accountId}-${month}`,
      accountId,
      month,
      period: PERIOD_LABELS[month],
      openingBalance: opening,
      closingBalance: closing,
      totalCredits: stats.credits,
      totalDebits: stats.debits,
      transactionCount: stats.count,
      status: month === "2026-12" ? "processing" : "available",
    });

    closing = opening;
  }

  return statements;
}

/** Monthly statements for both accounts (newest first). */
export const MOCK_STATEMENTS: Statement[] = [
  ...buildStatements("acc-1", MOCK_ACCOUNTS[0].balance),
  ...buildStatements("acc-2", MOCK_ACCOUNTS[1].balance),
];
