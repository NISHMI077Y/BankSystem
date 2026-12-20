/**
 * ⚠️ MOCK transfer service.
 *
 * The Spring Boot backend does not exist yet. This service simulates a
 * transfer with artificial latency, validates it against fictional mock
 * data, and records it in an in-memory store for the success/receipt
 * screens. NO real money moves and nothing leaves the browser.
 */

import { MOCK_ACCOUNTS } from "@/mocks/accounts.mock";
import {
  TRANSFER_FEES,
  TRANSFER_MAX_AMOUNT,
} from "@/mocks/transfers.mock";
import { listBeneficiariesSync } from "@/services/beneficiary.service";
import type {
  TransferDraft,
  TransferRecord,
} from "@/types/transfer.types";

const MOCK_LATENCY_MS = 900;

/** Completed simulated transfers, keyed by reference. */
const completedTransfers = new Map<string, TransferRecord>();

/** Draft waiting for review (form → review hand-off). */
let currentDraft: TransferDraft | null = null;

/** Re-entrancy guard: prevents duplicate submissions. */
let executing = false;

const delay = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/* ----------------------------- draft store ----------------------------- */

export function setTransferDraft(draft: TransferDraft): void {
  currentDraft = draft;
}

export function getTransferDraft(): TransferDraft | null {
  return currentDraft;
}

export function clearTransferDraft(): void {
  currentDraft = null;
}

/* ------------------------- completed transfers ------------------------- */

export function getTransferRecord(transferId: string): TransferRecord | null {
  return completedTransfers.get(transferId) ?? null;
}

/** Test hook: number of recorded simulated transfers. */
export function __getTransferCount(): number {
  return completedTransfers.size;
}

function generateReference(): string {
  const now = new Date();
  const yyyymmdd = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `NXB-${yyyymmdd}-${suffix}`;
}

/**
 * Executes a SIMULATED transfer: validates against mock data, waits, then
 * records it. Rejects when another execution is already in flight
 * (duplicate-submission guard) or when validation fails.
 */
export async function executeTransfer(
  draft: TransferDraft,
): Promise<TransferRecord> {
  if (executing) {
    throw new Error(
      "A transfer is already in progress. Please wait for it to complete.",
    );
  }

  executing = true;
  try {
    await delay(MOCK_LATENCY_MS);

    const account = MOCK_ACCOUNTS.find(
      (candidate) => candidate.id === draft.sourceAccountId,
    );
    if (!account) {
      throw new Error("Source account not found.");
    }

    const beneficiary = listBeneficiariesSync().find(
      (candidate) => candidate.id === draft.beneficiaryId && candidate.verified,
    );
    if (!beneficiary) {
      throw new Error(
        "Selected beneficiary is not available. Choose a verified beneficiary.",
      );
    }

    if (!(draft.amount > 0)) {
      throw new Error("Enter a valid transfer amount.");
    }
    if (draft.amount > TRANSFER_MAX_AMOUNT) {
      throw new Error(
        `Transfers are limited to LKR ${TRANSFER_MAX_AMOUNT.toLocaleString("en-US")} per transaction.`,
      );
    }

    const fee = TRANSFER_FEES[draft.type];
    const totalDebit = draft.amount + fee;
    if (totalDebit > account.balance) {
      throw new Error(
        `Insufficient balance — available LKR ${account.balance.toLocaleString("en-US", { minimumFractionDigits: 2 })} (including the LKR ${fee.toFixed(2)} fee).`,
      );
    }

    const record: TransferRecord = {
      ...draft,
      transferId: generateReference(),
      fee,
      totalDebit,
      createdAt: new Date().toISOString(),
      status: "completed",
      source: {
        accountId: account.id,
        name: account.name,
        maskedNumber: account.maskedNumber,
        balanceAfter: account.balance - totalDebit,
      },
      destination: {
        beneficiaryId: beneficiary.id,
        name: beneficiary.name,
        bankName: beneficiary.bankName,
        maskedAccount: beneficiary.maskedAccount,
      },
    };

    completedTransfers.set(record.transferId, record);
    clearTransferDraft();
    return record;
  } finally {
    executing = false;
  }
}
