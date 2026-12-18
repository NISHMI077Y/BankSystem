/**
 * ⚠️ MOCK account service.
 *
 * The Spring Boot backend does not exist yet. These functions mimic network
 * requests with artificial latency so the account module can be developed and
 * demoed end-to-end. All data is fictional — no real accounts are involved.
 */

import {
  MOCK_ACCOUNTS,
  MOCK_ACCOUNT_TRANSACTIONS,
  MOCK_STATEMENTS,
} from "@/mocks/accounts.mock";
import type { BankAccount } from "@/types/dashboard.types";
import type { AccountTransaction, Statement } from "@/types/accounts.types";

const MOCK_LATENCY_MS = 600;

let simulateFailure = false;

/**
 * Test-only hook: make account requests fail so the error state can be
 * exercised. Never called by application code.
 */
export function __simulateAccountsFailure(next: boolean): void {
  simulateFailure = next;
}

const delay = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function assertNotFailing() {
  if (simulateFailure) {
    throw new Error("Unable to load accounts. Please try again.");
  }
}

/** All customer accounts. */
export async function fetchAccounts(): Promise<BankAccount[]> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return MOCK_ACCOUNTS;
}

/** A single account, or null when it does not exist (mock 404). */
export async function fetchAccountById(
  accountId: string,
): Promise<BankAccount | null> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return MOCK_ACCOUNTS.find((account) => account.id === accountId) ?? null;
}

/** Transaction history for one account, newest first. */
export async function fetchAccountActivity(
  accountId: string,
): Promise<AccountTransaction[]> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return MOCK_ACCOUNT_TRANSACTIONS.filter(
    (transaction) => transaction.accountId === accountId,
  ).sort((a, b) => b.date.localeCompare(a.date));
}

/** Monthly statements for one account, newest first. */
export async function fetchAccountStatements(
  accountId: string,
): Promise<Statement[]> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return MOCK_STATEMENTS.filter(
    (statement) => statement.accountId === accountId,
  ).sort((a, b) => b.month.localeCompare(a.month));
}
