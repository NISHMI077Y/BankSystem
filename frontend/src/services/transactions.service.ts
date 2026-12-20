/**
 * ⚠️ MOCK transaction service.
 *
 * Serves the full simulated transaction history (both customer accounts) with
 * artificial latency. All data is fictional — no real transactions exist.
 * Filtering, sorting and pagination are applied by the screen on top of this
 * list, mirroring the account activity screen.
 */

import { MOCK_ACCOUNT_TRANSACTIONS } from "@/mocks/accounts.mock";
import type { AccountTransaction } from "@/types/accounts.types";

const MOCK_LATENCY_MS = 600;

let simulateFailure = false;

/**
 * Test-only hook: make transaction requests fail so the error state can be
 * exercised. Never called by application code.
 */
export function __simulateTransactionsFailure(next: boolean): void {
  simulateFailure = next;
}

const delay = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function assertNotFailing() {
  if (simulateFailure) {
    throw new Error("Unable to load transactions. Please try again.");
  }
}

/** Full history across all accounts, newest first. */
export async function fetchTransactions(): Promise<AccountTransaction[]> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return [...MOCK_ACCOUNT_TRANSACTIONS].sort(
    (a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id),
  );
}

/** A single transaction by reference, or null (mock 404). */
export async function fetchTransactionById(
  transactionId: string,
): Promise<AccountTransaction | null> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return (
    MOCK_ACCOUNT_TRANSACTIONS.find((item) => item.id === transactionId) ?? null
  );
}
