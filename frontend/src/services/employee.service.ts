/**
 * ⚠️ MOCK employee portal service.
 *
 * In-memory fictional data with simulated latency. Review actions update the
 * same customer, verification, and activity stores so the portal remains
 * consistent across routes. No request leaves the browser and no real banking
 * or authorization decision is performed.
 */

import { z } from "zod";
import {
  MOCK_CUSTOMER_VERIFICATIONS,
  MOCK_EMPLOYEE,
  MOCK_EMPLOYEE_CUSTOMERS,
  MOCK_OPERATIONAL_ACTIVITIES,
} from "@/mocks/employee.mock";
import type {
  CustomerVerification,
  EmployeeCustomer,
  EmployeeOverview,
  EmployeeStats,
  OperationalActivity,
  ReviewVerificationInput,
} from "@/types/employee.types";

const MOCK_LATENCY_MS = 450;
const MOCK_REVIEW_DATE = "2026-12-17";
const MOCK_REVIEW_TIMESTAMP = "2026-12-17T10:30:00Z";

const reviewSchema = z.object({
  verificationId: z.string().min(1),
  decision: z.enum(["approved", "rejected"]),
});

let customers: EmployeeCustomer[] = MOCK_EMPLOYEE_CUSTOMERS.map((item) => ({
  ...item,
}));
let verifications: CustomerVerification[] =
  MOCK_CUSTOMER_VERIFICATIONS.map((item) => ({ ...item }));
let activities: OperationalActivity[] =
  MOCK_OPERATIONAL_ACTIVITIES.map((item) => ({ ...item }));
let nextActivityId = 5;
let simulateFailure = false;

/** Test-only hook for exercising the portal's query error states. */
export function __simulateEmployeeFailure(next: boolean): void {
  simulateFailure = next;
}

const delay = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function assertNotFailing() {
  if (simulateFailure) {
    throw new Error("Unable to load employee portal data. Please try again.");
  }
}

function copyCustomer(customer: EmployeeCustomer): EmployeeCustomer {
  return { ...customer };
}

/** Synchronous customer snapshot for related modules such as fraud investigations. */
export function listEmployeeCustomersSync(): EmployeeCustomer[] {
  return customers.map(copyCustomer);
}

function copyVerification(
  verification: CustomerVerification,
): CustomerVerification {
  return { ...verification };
}

/** Derive dashboard statistics from the same live stores used by the pages. */
export function calculateEmployeeStats(
  customerItems: EmployeeCustomer[],
  verificationItems: CustomerVerification[],
): EmployeeStats {
  return {
    totalCustomers: customerItems.length,
    verifiedCustomers: customerItems.filter(
      (customer) => customer.verificationStatus === "approved",
    ).length,
    pendingVerifications: verificationItems.filter(
      (verification) =>
        verification.status === "pending" ||
        verification.status === "in_review",
    ).length,
    highRiskCustomers: customerItems.filter(
      (customer) => customer.riskLevel === "high",
    ).length,
  };
}

/** Customer statistics and operational activity for the employee overview. */
export async function fetchEmployeeOverview(): Promise<EmployeeOverview> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return {
    stats: calculateEmployeeStats(customers, verifications),
    activities: [...activities]
      .map((activity) => ({ ...activity }))
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
  };
}

/** All fictional customers, alphabetically for predictable list rendering. */
export async function fetchEmployeeCustomers(): Promise<EmployeeCustomer[]> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return customers
    .map(copyCustomer)
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** One customer profile, or null for an unknown fictional ID. */
export async function fetchEmployeeCustomer(
  customerId: string,
): Promise<EmployeeCustomer | null> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  const customer = customers.find((item) => item.id === customerId);
  return customer ? copyCustomer(customer) : null;
}

/** Verification queue with open items first, then newest submissions. */
export async function fetchEmployeeVerifications(): Promise<
  CustomerVerification[]
> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  const openRank = (status: CustomerVerification["status"]) =>
    status === "pending" || status === "in_review" ? 0 : 1;
  return [...verifications]
    .map(copyVerification)
    .sort(
      (a, b) =>
        openRank(a.status) - openRank(b.status) ||
        b.submittedAt.localeCompare(a.submittedAt),
    );
}

/**
 * Mock an approve/reject decision. The UI remains informational until a real
 * backend performs authorized review; this function only changes demo state.
 */
export async function reviewVerification(
  input: ReviewVerificationInput,
): Promise<CustomerVerification> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Choose a valid verification decision.");
  }

  const existing = verifications.find(
    (item) => item.id === parsed.data.verificationId,
  );
  if (!existing) throw new Error("Verification not found.");
  if (existing.status === "approved" || existing.status === "rejected") {
    throw new Error("This verification has already been reviewed.");
  }
  const customer = customers.find((item) => item.id === existing.customerId);
  if (!customer) throw new Error("Customer not found.");

  const decision = parsed.data.decision;
  const updated: CustomerVerification = {
    ...existing,
    status: decision,
    reviewedAt: MOCK_REVIEW_DATE,
    reviewer: MOCK_EMPLOYEE.name,
  };
  verifications = verifications.map((item) =>
    item.id === updated.id ? updated : item,
  );
  customers = customers.map((item) =>
    item.id === customer.id
      ? {
          ...item,
          status: decision === "approved" ? "active" : "suspended",
          verificationStatus: decision,
        }
      : item,
  );

  const activity: OperationalActivity = {
    id: `act-${String(nextActivityId++).padStart(3, "0")}`,
    title:
      decision === "approved"
        ? "Verification approved"
        : "Verification rejected",
    detail: `${customer.name} · ${existing.documentType}`,
    timestamp: MOCK_REVIEW_TIMESTAMP,
    status: decision === "approved" ? "success" : "error",
  };
  activities = [activity, ...activities];
  return copyVerification(updated);
}
