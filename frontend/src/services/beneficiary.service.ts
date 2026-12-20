/**
 * ⚠️ MOCK beneficiary service.
 *
 * In-memory CRUD store for saved payees. Seeded from the transfer mock and
 * mutated by the beneficiary screens — the transfer form reads the SAME store
 * through `listBeneficiariesSync()`, so adds/edits/deletes are reflected
 * everywhere. Nothing leaves the browser; no real bank is contacted.
 */

import { z } from "zod";
import { MOCK_BENEFICIARIES } from "@/mocks/transfers.mock";
import type {
  Beneficiary,
  CreateBeneficiaryValues,
  EditBeneficiaryValues,
} from "@/types/beneficiary.types";

const MOCK_LATENCY_MS = 500;

/** Fictional banks offered for external payees. */
export const BANK_OPTIONS = [
  "NEXUS BANK",
  "Bank of Colombo",
  "People's Bank",
  "Commercial Bank",
  "Sampath Bank",
] as const;

/** Form values shared by create and edit (accountNumber unused on edit). */
export interface BeneficiaryFormValues {
  name: string;
  accountNumber: string;
  scope: "internal" | "external";
  bankName: string;
}

/**
 * Zod schema factory: create mode enforces the account number pattern;
 * edit mode never sees the field (it is read-only there).
 */
export function beneficiaryFormSchema(mode: "create" | "edit") {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(2, "Enter the beneficiary name")
        .max(60, "Name must be 60 characters or less"),
      accountNumber: z.string().trim(),
      scope: z.enum(["internal", "external"]),
      bankName: z.string().trim().min(1, "Select a bank"),
    })
    .superRefine((data, ctx) => {
      if (
        mode === "create" &&
        !/^\d{6,12}$/.test(data.accountNumber ?? "")
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["accountNumber"],
          message: "Account number must be 6–12 digits",
        });
      }
    });
}

/* ------------------------------ live store ------------------------------ */

/** Mutable store — seeded once per session from the transfer mock. */
let store: Beneficiary[] = MOCK_BENEFICIARIES.map((item) => ({ ...item }));

/** Next id counter (seed occupies ben-1 … ben-4). */
let nextId = 5;

let simulateFailure = false;

/**
 * Test-only hook: make beneficiary requests fail so the error state can be
 * exercised. Never called by application code.
 */
export function __simulateBeneficiariesFailure(next: boolean): void {
  simulateFailure = next;
}

const delay = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function assertNotFailing() {
  if (simulateFailure) {
    throw new Error("Unable to load beneficiaries. Please try again.");
  }
}

/**
 * Synchronous snapshot of the current store. Used by the transfer module
 * (form/review/execution) so payee changes are visible without a refetch.
 */
export function listBeneficiariesSync(): Beneficiary[] {
  return store;
}

/** All beneficiaries, newest first. */
export async function fetchBeneficiaries(): Promise<Beneficiary[]> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return [...store].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** A single beneficiary, or null when it does not exist (mock 404). */
export async function fetchBeneficiaryById(
  beneficiaryId: string,
): Promise<Beneficiary | null> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return store.find((item) => item.id === beneficiaryId) ?? null;
}

function maskAccount(accountNumber: string): string {
  return `•••• ${accountNumber.slice(-4)}`;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Create a simulated payee. New payees start unverified (pending). */
export async function createBeneficiary(
  input: CreateBeneficiaryValues,
): Promise<Beneficiary> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();

  const parsed = beneficiaryFormSchema("create").safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid beneficiary.");
  }

  const values = parsed.data;
  const beneficiary: Beneficiary = {
    id: `ben-${nextId++}`,
    name: values.name,
    bankName:
      values.scope === "internal" ? "NEXUS BANK" : values.bankName,
    maskedAccount: maskAccount(values.accountNumber),
    scope: values.scope,
    verified: false,
    createdAt: todayIso(),
  };
  store = [beneficiary, ...store];
  return beneficiary;
}

/** Update name/scope/bank. Returns null for an unknown id (mock 404). */
export async function updateBeneficiary(
  beneficiaryId: string,
  input: EditBeneficiaryValues,
): Promise<Beneficiary | null> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();

  // The edit form never sends the (read-only) account number.
  const parsed = beneficiaryFormSchema("edit").safeParse({
    ...input,
    accountNumber: "",
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid beneficiary.");
  }

  const existing = store.find((item) => item.id === beneficiaryId);
  if (!existing) return null;

  const values = parsed.data;
  const updated: Beneficiary = {
    ...existing,
    name: values.name,
    scope: values.scope,
    bankName: values.scope === "internal" ? "NEXUS BANK" : values.bankName,
  };
  store = store.map((item) => (item.id === beneficiaryId ? updated : item));
  return updated;
}

/** Delete a simulated payee. Returns false for an unknown id. */
export async function deleteBeneficiary(
  beneficiaryId: string,
): Promise<boolean> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  const exists = store.some((item) => item.id === beneficiaryId);
  if (!exists) return false;
  store = store.filter((item) => item.id !== beneficiaryId);
  return true;
}
