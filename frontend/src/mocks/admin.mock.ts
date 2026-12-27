/**
 * Fictional super admin data. No real users, roles, audit events, services,
 * or production metrics are represented here.
 */

import { MOCK_EMPLOYEE_CUSTOMERS } from "@/mocks/employee.mock";
import type {
  AdminActivityPoint,
  AdminApiActivityPoint,
  AdminAuditLog,
  AdminRole,
  AdminServiceStatus,
  AdminSystemEvent,
  AdminUser,
} from "@/types/admin.types";

const CUSTOMER_PERMISSIONS = ["accounts:read", "transactions:read"];

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/** Reuse the existing fictional customer identities in the admin directory. */
export const MOCK_ADMIN_CUSTOMERS: AdminUser[] =
  MOCK_EMPLOYEE_CUSTOMERS.map((customer) => ({
    id: customer.id,
    type: "customer",
    name: customer.name,
    initials: initials(customer.name),
    email: customer.email,
    phone: customer.phone,
    status: customer.status === "active" ? "active" : "inactive",
    role: "customer",
    roleLabel: "Customer",
    createdAt: customer.customerSince,
    lastActive: customer.lastActivity,
    location: customer.location,
    segment: customer.segment,
    accounts: customer.accounts,
    permissions: CUSTOMER_PERMISSIONS,
  }));

export const MOCK_ADMIN_USER: AdminUser = {
  id: "emp-003",
  type: "employee",
  name: "Nadeesha Fernando",
  initials: "NF",
  email: "nadeesha.fernando@nexusbank.demo",
  phone: "+94 77 555 0203",
  status: "active",
  role: "super_admin",
  roleLabel: "Super admin",
  createdAt: "2023-01-15",
  lastActive: "2026-12-17",
  location: "Colombo",
  department: "Platform administration",
  permissions: [
    "users:read",
    "users:write",
    "roles:write",
    "audit:read",
    "monitoring:read",
  ],
};

export const MOCK_ADMIN_EMPLOYEES: AdminUser[] = [
  MOCK_ADMIN_USER,
  {
    id: "emp-001",
    type: "employee",
    name: "Ayesha Silva",
    initials: "AS",
    email: "ayesha.silva@nexusbank.demo",
    phone: "+94 77 555 0201",
    status: "active",
    role: "operations",
    roleLabel: "Operations",
    createdAt: "2024-03-11",
    lastActive: "2026-12-17",
    location: "Colombo",
    department: "Operations",
    permissions: ["users:read", "fraud:review", "audit:read"],
  },
  {
    id: "emp-002",
    type: "employee",
    name: "M. Perera",
    initials: "MP",
    email: "m.perera@nexusbank.demo",
    phone: "+94 77 555 0202",
    status: "active",
    role: "relationship_manager",
    roleLabel: "Relationship manager",
    createdAt: "2024-06-24",
    lastActive: "2026-12-16",
    location: "Kandy",
    department: "Customer relationships",
    permissions: ["users:read", "customers:write"],
  },
  {
    id: "emp-004",
    type: "employee",
    name: "Ravi Wijeratne",
    initials: "RW",
    email: "ravi.wijeratne@nexusbank.demo",
    phone: "+94 77 555 0204",
    status: "inactive",
    role: "auditor",
    roleLabel: "Auditor",
    createdAt: "2025-02-10",
    lastActive: "2026-12-10",
    location: "Galle",
    department: "Internal audit",
    permissions: ["audit:read", "monitoring:read"],
  },
  {
    id: "emp-005",
    type: "employee",
    name: "Saman Ratnayake",
    initials: "SR",
    email: "saman.ratnayake@nexusbank.demo",
    phone: "+94 77 555 0205",
    status: "active",
    role: "operations",
    roleLabel: "Operations",
    createdAt: "2025-08-18",
    lastActive: "2026-12-15",
    location: "Negombo",
    department: "Operations",
    permissions: ["users:read", "fraud:review", "audit:read"],
  },
];

export const MOCK_ADMIN_ROLES: AdminRole[] = [
  {
    id: "super_admin",
    name: "Super admin",
    description: "Full fictional platform administration and audit access.",
    permissions: MOCK_ADMIN_USER.permissions,
    userCount: 1,
    isSystem: true,
  },
  {
    id: "operations",
    name: "Operations",
    description: "Customer operations and mock fraud review workflow.",
    permissions: ["users:read", "fraud:review", "audit:read"],
    userCount: 2,
    isSystem: false,
  },
  {
    id: "relationship_manager",
    name: "Relationship manager",
    description: "Read customer context and manage fictional relationships.",
    permissions: ["users:read", "customers:write"],
    userCount: 1,
    isSystem: false,
  },
  {
    id: "auditor",
    name: "Auditor",
    description: "Read-only access to fictional audit and monitoring events.",
    permissions: ["audit:read", "monitoring:read"],
    userCount: 1,
    isSystem: false,
  },
  {
    id: "customer",
    name: "Customer",
    description: "Customer access to fictional accounts and transactions.",
    permissions: CUSTOMER_PERMISSIONS,
    userCount: MOCK_ADMIN_CUSTOMERS.length,
    isSystem: true,
  },
];

export const ADMIN_ROLE_LABELS: Record<AdminRole["id"], string> = {
  super_admin: "Super admin",
  operations: "Operations",
  relationship_manager: "Relationship manager",
  auditor: "Auditor",
  customer: "Customer",
};

export const ADMIN_ACTION_LABELS = {
  authentication: "Authentication",
  user_management: "User management",
  role_management: "Role management",
  fraud_review: "Fraud review",
  system: "System",
  transaction: "Transaction",
} as const;

export const MOCK_ADMIN_ACTIVITY: AdminActivityPoint[] = [
  { label: "09:00", transactions: 164, requests: 420 },
  { label: "10:00", transactions: 182, requests: 460 },
  { label: "11:00", transactions: 201, requests: 510 },
  { label: "12:00", transactions: 176, requests: 480 },
  { label: "13:00", transactions: 223, requests: 560 },
  { label: "14:00", transactions: 338, requests: 720 },
];

export const MOCK_ADMIN_AUDIT_LOGS: AdminAuditLog[] = [
  {
    id: "audit-001",
    activity: "Super admin signed in",
    user: "Nadeesha Fernando",
    userId: "emp-003",
    timestamp: "2026-12-17T14:02:00Z",
    actionType: "authentication",
    details: "Fictional admin session started.",
    severity: "info",
  },
  {
    id: "audit-002",
    activity: "Employee role reviewed",
    user: "Ayesha Silva",
    userId: "emp-001",
    timestamp: "2026-12-17T13:48:00Z",
    actionType: "role_management",
    details: "Operations permissions checked in the demo.",
    severity: "info",
  },
  {
    id: "audit-003",
    activity: "Customer profile viewed",
    user: "M. Perera",
    userId: "emp-002",
    timestamp: "2026-12-17T13:31:00Z",
    actionType: "user_management",
    details: "Nimesh Perera profile opened for review.",
    severity: "info",
  },
  {
    id: "audit-004",
    activity: "Fraud alert escalated",
    user: "Ayesha Silva",
    userId: "emp-001",
    timestamp: "2026-12-17T13:05:00Z",
    actionType: "fraud_review",
    details: "Mock escalation recorded for fraud-002.",
    severity: "warning",
  },
  {
    id: "audit-005",
    activity: "Database latency degraded",
    user: "System",
    userId: "system-db",
    timestamp: "2026-12-17T12:44:00Z",
    actionType: "system",
    details: "Simulated customer database latency warning.",
    severity: "warning",
  },
  {
    id: "audit-006",
    activity: "Transaction receipt downloaded",
    user: "Nimesh Perera",
    userId: "cust-1001",
    timestamp: "2026-12-17T12:18:00Z",
    actionType: "transaction",
    details: "Fictional receipt event; no real file was accessed.",
    severity: "info",
  },
  {
    id: "audit-007",
    activity: "Inactive employee reviewed",
    user: "Nadeesha Fernando",
    userId: "emp-003",
    timestamp: "2026-12-17T11:52:00Z",
    actionType: "user_management",
    details: "Ravi Wijeratne remains inactive in this mock scenario.",
    severity: "info",
  },
  {
    id: "audit-008",
    activity: "Audit pipeline unavailable",
    user: "System",
    userId: "system-audit",
    timestamp: "2026-12-17T11:20:00Z",
    actionType: "system",
    details: "Simulated offline event for monitoring demonstration.",
    severity: "error",
  },
  {
    id: "audit-009",
    activity: "Customer sign-in succeeded",
    user: "Shenali Perera",
    userId: "cust-1002",
    timestamp: "2026-12-17T10:46:00Z",
    actionType: "authentication",
    details: "Fictional customer authentication event.",
    severity: "info",
  },
  {
    id: "audit-010",
    activity: "Role permissions updated",
    user: "Nadeesha Fernando",
    userId: "emp-003",
    timestamp: "2026-12-17T10:12:00Z",
    actionType: "role_management",
    details: "Auditor read-only permissions reviewed in the demo.",
    severity: "info",
  },
];

export const MOCK_ADMIN_SERVICES: AdminServiceStatus[] = [
  {
    id: "api-gateway",
    name: "API Gateway",
    description: "Fictional request routing and rate limiting.",
    status: "operational",
    uptime: "99.98%",
    latencyMs: 42,
    lastChecked: "2026-12-17T14:00:00Z",
  },
  {
    id: "auth-service",
    name: "Authentication",
    description: "Mock sign-in and session service.",
    status: "operational",
    uptime: "99.95%",
    latencyMs: 68,
    lastChecked: "2026-12-17T14:00:00Z",
  },
  {
    id: "customer-db",
    name: "Customer database",
    description: "Simulated customer data store.",
    status: "degraded",
    uptime: "99.72%",
    latencyMs: 184,
    lastChecked: "2026-12-17T13:58:00Z",
  },
  {
    id: "transaction-worker",
    name: "Transaction worker",
    description: "Mock transaction processing queue.",
    status: "operational",
    uptime: "99.91%",
    latencyMs: 96,
    lastChecked: "2026-12-17T14:00:00Z",
  },
  {
    id: "audit-pipeline",
    name: "Audit pipeline",
    description: "Simulated audit event delivery.",
    status: "offline",
    uptime: "98.10%",
    latencyMs: null,
    lastChecked: "2026-12-17T13:55:00Z",
  },
];

export const MOCK_ADMIN_API_ACTIVITY: AdminApiActivityPoint[] = [
  { label: "09:00", requests: 420, errors: 4 },
  { label: "10:00", requests: 460, errors: 7 },
  { label: "11:00", requests: 510, errors: 5 },
  { label: "12:00", requests: 480, errors: 18 },
  { label: "13:00", requests: 560, errors: 9 },
  { label: "14:00", requests: 720, errors: 6 },
];

export const MOCK_ADMIN_SYSTEM_EVENTS: AdminSystemEvent[] = [
  {
    id: "event-001",
    message: "API gateway traffic returned to the normal mock range.",
    service: "API Gateway",
    timestamp: "2026-12-17T14:01:00Z",
    severity: "info",
  },
  {
    id: "event-002",
    message: "Customer database latency exceeded the fictional threshold.",
    service: "Customer database",
    timestamp: "2026-12-17T13:58:00Z",
    severity: "warning",
  },
  {
    id: "event-003",
    message: "Audit pipeline is offline in this simulated scenario.",
    service: "Audit pipeline",
    timestamp: "2026-12-17T13:55:00Z",
    severity: "error",
  },
  {
    id: "event-004",
    message: "Mock transaction worker completed its latest batch.",
    service: "Transaction worker",
    timestamp: "2026-12-17T13:42:00Z",
    severity: "info",
  },
];
