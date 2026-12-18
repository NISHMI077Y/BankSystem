/**
 * Fictional data for the money transfer module.
 * Beneficiaries and fees are simulated — no real accounts or banks exist.
 */

import type { TransferType } from "@/types/transfer.types";

export interface Beneficiary {
  id: string;
  name: string;
  bankName: string;
  /** Masked account number, e.g. "•••• 9034". */
  maskedAccount: string;
  /** Internal = NEXUS BANK, external = another fictional bank. */
  scope: "internal" | "external";
  /** Unverified beneficiaries cannot be selected. */
  verified: boolean;
}

export const MOCK_BENEFICIARIES: Beneficiary[] = [
  {
    id: "ben-1",
    name: "Amal Perera",
    bankName: "NEXUS BANK",
    maskedAccount: "•••• 9034",
    scope: "internal",
    verified: true,
  },
  {
    id: "ben-2",
    name: "Sanduni Silva",
    bankName: "NEXUS BANK",
    maskedAccount: "•••• 5512",
    scope: "internal",
    verified: true,
  },
  {
    id: "ben-3",
    name: "Ceylon Coffee Co.",
    bankName: "Bank of Colombo",
    maskedAccount: "•••• 7781",
    scope: "external",
    verified: true,
  },
  {
    id: "ben-4",
    name: "Ruwan Jayasuriya",
    bankName: "People's Bank",
    maskedAccount: "•••• 3390",
    scope: "external",
    verified: false,
  },
];

/** Fictional fee schedule per transfer type (LKR). */
export const TRANSFER_FEES: Record<TransferType, number> = {
  standard: 25,
  instant: 75,
  scheduled: 10,
};

export const TRANSFER_TYPE_LABELS: Record<TransferType, string> = {
  standard: "Standard",
  instant: "Instant",
  scheduled: "Scheduled",
};

export const TRANSFER_TYPE_DESCRIPTIONS: Record<TransferType, string> = {
  standard: "Arrives in 1–2 business days",
  instant: "Arrives within minutes",
  scheduled: "Sent next business day",
};

/** Per-transaction demo limit (fictional). */
export const TRANSFER_MAX_AMOUNT = 1_000_000;
