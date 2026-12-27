/** Shared types for the fictional fraud investigation module. */

import type { EmployeeCustomer } from "./employee.types";

export type FraudRiskLevel = "low" | "medium" | "high" | "critical";
export type FraudReviewStatus =
  | "open"
  | "reviewed"
  | "escalated"
  | "dismissed";
export type FraudAction = "reviewed" | "escalated" | "dismissed";
export type FraudTransactionStatus = "completed" | "pending" | "failed";

/** A fictional suspicious transaction. Amounts are denominated in LKR. */
export interface FraudTransaction {
  id: string;
  alertId: string;
  description: string;
  merchant: string;
  amount: number;
  date: string;
  status: FraudTransactionStatus;
  reference: string;
  location: string;
}

export interface FraudInvestigationNote {
  id: string;
  author: string;
  body: string;
  createdAt: string;
}

/**
 * Risk score and classification are supplied by mock data, not calculated by
 * the frontend. They must never be presented as reliable crime detection.
 */
export interface FraudAlert {
  id: string;
  customerId: string;
  riskScore: number;
  riskLevel: FraudRiskLevel;
  reason: string;
  status: FraudReviewStatus;
  createdAt: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  transactions: FraudTransaction[];
  investigationNotes: FraudInvestigationNote[];
}

/** API-friendly alert DTO with the related fictional customer record. */
export interface FraudAlertRecord {
  alert: FraudAlert;
  customer: EmployeeCustomer;
}

export interface FraudStats {
  totalAlerts: number;
  openAlerts: number;
  highRiskAlerts: number;
  escalatedAlerts: number;
}

export interface FraudReviewInput {
  alertId: string;
  action: FraudAction;
}

export interface FraudNoteInput {
  alertId: string;
  body: string;
}
