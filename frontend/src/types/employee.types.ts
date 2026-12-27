/** Shared types for the fictional employee operations portal. */

export type EmployeeRole = "operations" | "relationship_manager";

export type CustomerSegment = "personal" | "premium" | "business";
export type CustomerStatus = "active" | "pending" | "suspended";
export type VerificationStatus =
  | "pending"
  | "in_review"
  | "approved"
  | "rejected";
export type RiskLevel = "low" | "medium" | "high";

export interface Employee {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: EmployeeRole;
}

export interface EmployeeCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  segment: CustomerSegment;
  status: CustomerStatus;
  verificationStatus: VerificationStatus;
  riskLevel: RiskLevel;
  customerSince: string;
  location: string;
  occupation: string;
  accounts: number;
  totalBalance: number;
  lastActivity: string;
}

export interface CustomerVerification {
  id: string;
  customerId: string;
  customerName: string;
  documentType: string;
  status: VerificationStatus;
  submittedAt: string;
  reviewedAt: string | null;
  reviewer: string | null;
  note: string;
}

export type OperationalActivityStatus = "success" | "warning" | "info" | "error";

export interface OperationalActivity {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  status: OperationalActivityStatus;
}

export interface EmployeeStats {
  totalCustomers: number;
  verifiedCustomers: number;
  pendingVerifications: number;
  highRiskCustomers: number;
}

export interface EmployeeOverview {
  stats: EmployeeStats;
  activities: OperationalActivity[];
}

export type VerificationDecision = "approved" | "rejected";

export interface ReviewVerificationInput {
  verificationId: string;
  decision: VerificationDecision;
}
