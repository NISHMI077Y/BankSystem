/**
 * ⚠️ MOCK fraud investigation service.
 *
 * Risk scores and classifications are supplied by MOCK_FRAUD_ALERTS. This
 * service does not calculate risk, detect financial crime, or make real review
 * decisions. The typed service contract can later be backed by an authorized
 * Spring Boot API without changing the reusable UI components.
 */

import { z } from "zod";
import { MOCK_EMPLOYEE } from "@/mocks/employee.mock";
import { MOCK_FRAUD_ALERTS } from "@/mocks/fraud.mock";
import { listEmployeeCustomersSync } from "@/services/employee.service";
import type {
  FraudAlert,
  FraudAlertRecord,
  FraudNoteInput,
  FraudReviewInput,
  FraudStats,
} from "@/types/fraud.types";

const MOCK_LATENCY_MS = 450;
const MOCK_REVIEW_DATE = "2026-12-17";
const MOCK_REVIEW_TIMESTAMP = "2026-12-17T11:00:00Z";
const MOCK_NOTE_TIMESTAMP = "2026-12-17T11:15:00Z";

const reviewSchema = z.object({
  alertId: z.string().min(1),
  action: z.enum(["reviewed", "escalated", "dismissed"]),
});

/** Zod schema for the investigation-note composer. */
export const fraudNoteSchema = z.object({
  body: z
    .string()
    .trim()
    .min(2, "Enter an investigation note")
    .max(1000, "Notes must be 1000 characters or less"),
});
export type FraudNoteFormValues = z.infer<typeof fraudNoteSchema>;

/** Transport-neutral contract for a future authorized backend adapter. */
export interface FraudService {
  fetchAlerts(): Promise<FraudAlertRecord[]>;
  fetchAlert(alertId: string): Promise<FraudAlertRecord | null>;
  reviewAlert(input: FraudReviewInput): Promise<FraudAlertRecord>;
  addNote(input: FraudNoteInput): Promise<FraudAlertRecord>;
}

let alerts: FraudAlert[] = MOCK_FRAUD_ALERTS.map(copyAlert);
let nextNoteId = 7;
let simulateFailure = false;

/** Test-only hook for query and mutation error states. */
export function __simulateFraudFailure(next: boolean): void {
  simulateFailure = next;
}

const delay = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function assertNotFailing() {
  if (simulateFailure) {
    throw new Error("Unable to load fraud investigation data. Please try again.");
  }
}

function copyAlert(alert: FraudAlert): FraudAlert {
  return {
    ...alert,
    transactions: alert.transactions.map((transaction) => ({
      ...transaction,
    })),
    investigationNotes: alert.investigationNotes.map((note) => ({ ...note })),
  };
}

function toRecord(alert: FraudAlert): FraudAlertRecord {
  const customer = listEmployeeCustomersSync().find(
    (item) => item.id === alert.customerId,
  );
  if (!customer) throw new Error("Customer not found for fraud alert.");
  return { alert: copyAlert(alert), customer };
}

/** Derive overview counts from the supplied mock alerts. */
export function calculateFraudStats(alertItems: FraudAlert[]): FraudStats {
  return {
    totalAlerts: alertItems.length,
    openAlerts: alertItems.filter((alert) => alert.status === "open").length,
    highRiskAlerts: alertItems.filter(
      (alert) => alert.riskLevel === "high" || alert.riskLevel === "critical",
    ).length,
    escalatedAlerts: alertItems.filter(
      (alert) => alert.status === "escalated",
    ).length,
  };
}

/** All fictional alerts with their related customer records. */
export async function fetchFraudAlerts(): Promise<FraudAlertRecord[]> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return alerts
    .map(toRecord)
    .sort(
      (a, b) =>
        b.alert.riskScore - a.alert.riskScore ||
        b.alert.createdAt.localeCompare(a.alert.createdAt),
    );
}

/** One alert investigation, or null for an unknown fictional alert ID. */
export async function fetchFraudAlert(
  alertId: string,
): Promise<FraudAlertRecord | null> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  const alert = alerts.find((item) => item.id === alertId);
  return alert ? toRecord(alert) : null;
}

/** Mock a review-status action and append an audit note to the alert. */
export async function reviewFraudAlert(
  input: FraudReviewInput,
): Promise<FraudAlertRecord> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) throw new Error("Choose a valid fraud review action.");

  const existing = alerts.find((item) => item.id === parsed.data.alertId);
  if (!existing) throw new Error("Fraud alert not found.");
  if (existing.status === "reviewed" || existing.status === "dismissed") {
    throw new Error("This fraud alert is already closed.");
  }
  if (existing.status === "escalated" && parsed.data.action === "escalated") {
    throw new Error("This fraud alert is already escalated.");
  }

  const action = parsed.data.action;
  const actionNote =
    action === "reviewed"
      ? "Marked as reviewed by mock action."
      : action === "escalated"
        ? "Escalated for specialist review by mock action."
        : "Dismissed by mock action.";
  const updated: FraudAlert = {
    ...existing,
    status: action,
    reviewedAt: MOCK_REVIEW_DATE,
    reviewedBy: MOCK_EMPLOYEE.name,
    investigationNotes: [
      ...existing.investigationNotes,
      {
        id: `note-${nextNoteId++}`,
        author: MOCK_EMPLOYEE.name,
        body: actionNote,
        createdAt: MOCK_REVIEW_TIMESTAMP,
      },
    ],
  };
  alerts = alerts.map((item) => (item.id === updated.id ? updated : item));
  return toRecord(updated);
}

/** Add a fictional investigation note to an alert. */
export async function addFraudInvestigationNote(
  input: FraudNoteInput,
): Promise<FraudAlertRecord> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  const parsed = fraudNoteSchema.safeParse({ body: input.body });
  if (!parsed.success || !input.alertId) {
    throw new Error(
      parsed.error?.issues[0]?.message ?? "Enter an investigation note.",
    );
  }
  const existing = alerts.find((item) => item.id === input.alertId);
  if (!existing) throw new Error("Fraud alert not found.");

  const updated: FraudAlert = {
    ...existing,
    investigationNotes: [
      ...existing.investigationNotes,
      {
        id: `note-${nextNoteId++}`,
        author: MOCK_EMPLOYEE.name,
        body: parsed.data.body,
        createdAt: MOCK_NOTE_TIMESTAMP,
      },
    ],
  };
  alerts = alerts.map((item) => (item.id === updated.id ? updated : item));
  return toRecord(updated);
}

/** UI-facing service instance; replace with an HTTP adapter for Spring Boot. */
export const fraudService: FraudService = {
  fetchAlerts: fetchFraudAlerts,
  fetchAlert: fetchFraudAlert,
  reviewAlert: reviewFraudAlert,
  addNote: addFraudInvestigationNote,
};
