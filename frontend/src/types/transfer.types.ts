/** Shared types for the money transfer module. */

export type TransferType = "standard" | "instant" | "scheduled";

export interface TransferDraft {
  sourceAccountId: string;
  beneficiaryId: string;
  /** Always a positive number (validated before a draft is created). */
  amount: number;
  type: TransferType;
  description: string;
}

/** Snapshot of the source account embedded at execution time. */
export interface TransferSourceSnapshot {
  accountId: string;
  name: string;
  maskedNumber: string;
  /** Display-only projected balance after this simulated transfer. */
  balanceAfter: number;
}

/** Snapshot of the beneficiary embedded at execution time. */
export interface TransferDestinationSnapshot {
  beneficiaryId: string;
  name: string;
  bankName: string;
  maskedAccount: string;
}

/**
 * A completed SIMULATED transfer. This is demo data — it never represents
 * a real movement of funds.
 */
export interface TransferRecord extends TransferDraft {
  transferId: string;
  fee: number;
  totalDebit: number;
  /** ISO date-time of the simulated execution. */
  createdAt: string;
  status: "completed";
  source: TransferSourceSnapshot;
  destination: TransferDestinationSnapshot;
}

/** Form values (amount kept as a string for text input + Zod validation). */
export interface TransferFormValues {
  sourceAccountId: string;
  beneficiaryId: string;
  amount: string;
  type: TransferType;
  description: string;
}
