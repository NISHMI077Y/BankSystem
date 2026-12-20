/** Shared types for the beneficiary management module. */

export interface Beneficiary {
  id: string;
  name: string;
  bankName: string;
  /** Masked account number, e.g. "•••• 9034". */
  maskedAccount: string;
  /** Internal = NEXUS BANK, external = another fictional bank. */
  scope: "internal" | "external";
  /** Unverified beneficiaries cannot be selected in the transfer form. */
  verified: boolean;
  /** ISO date the payee was saved (simulated). */
  createdAt: string;
}

export type BeneficiaryScope = Beneficiary["scope"];

export type BeneficiaryScopeFilter = "all" | BeneficiaryScope;
export type BeneficiaryStatusFilter = "all" | "verified" | "pending";

/** Form values for creating a beneficiary (full account number captured). */
export interface CreateBeneficiaryValues {
  name: string;
  accountNumber: string;
  scope: BeneficiaryScope;
  bankName: string;
}

/** Form values for editing — the account number is never editable. */
export interface EditBeneficiaryValues {
  name: string;
  scope: BeneficiaryScope;
  bankName: string;
}
