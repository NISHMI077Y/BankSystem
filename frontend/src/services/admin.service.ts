/**
 * ⚠️ MOCK super admin service.
 *
 * All reads and writes are in-memory demonstrations. The typed contract can be
 * replaced by an authorized Spring Boot API adapter without changing the UI.
 * No production monitoring, user administration, or authorization is performed.
 */

import { z } from "zod";
import {
  ADMIN_ROLE_LABELS,
  MOCK_ADMIN_API_ACTIVITY,
  MOCK_ADMIN_ACTIVITY,
  MOCK_ADMIN_AUDIT_LOGS,
  MOCK_ADMIN_CUSTOMERS,
  MOCK_ADMIN_EMPLOYEES,
  MOCK_ADMIN_ROLES,
  MOCK_ADMIN_SERVICES,
  MOCK_ADMIN_SYSTEM_EVENTS,
  MOCK_ADMIN_USER,
} from "@/mocks/admin.mock";
import { MOCK_FRAUD_ALERTS } from "@/mocks/fraud.mock";
import type {
  AdminActivityPoint,
  AdminApiActivityPoint,
  AdminAuditLog,
  AdminDashboardData,
  AdminDashboardStats,
  AdminMonitoringData,
  AdminRole,
  AdminRoleAssignmentInput,
  AdminRolePermissionsInput,
  AdminServiceStatus,
  AdminStatusInput,
  AdminSystemEvent,
  AdminUser,
  AdminUserType,
} from "@/types/admin.types";

const MOCK_LATENCY_MS = 350;
const MOCK_ACTION_TIMESTAMP = "2026-12-17T14:15:00Z";

const statusSchema = z.object({
  userType: z.enum(["customer", "employee"]),
  userId: z.string().min(1),
  status: z.enum(["active", "inactive"]),
});

const roleAssignmentSchema = z.object({
  userType: z.enum(["customer", "employee"]),
  userId: z.string().min(1),
  role: z.enum([
    "super_admin",
    "operations",
    "relationship_manager",
    "auditor",
    "customer",
  ]),
});

const rolePermissionsSchema = z.object({
  roleId: z.enum([
    "super_admin",
    "operations",
    "relationship_manager",
    "auditor",
    "customer",
  ]),
  permissions: z.array(z.string().min(1)).min(1),
});

let users: AdminUser[] = [
  ...MOCK_ADMIN_CUSTOMERS,
  ...MOCK_ADMIN_EMPLOYEES,
].map(copyUser);
let roles: AdminRole[] = MOCK_ADMIN_ROLES.map(copyRole);
let auditLogs: AdminAuditLog[] = MOCK_ADMIN_AUDIT_LOGS.map(copyAuditLog);
let nextAuditId = 11;
let simulateFailure = false;

/** Test-only hook for exercising admin query error states. */
export function __simulateAdminFailure(next: boolean): void {
  simulateFailure = next;
}

const delay = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function assertNotFailing(): void {
  if (simulateFailure) {
    throw new Error("Unable to load admin demo data. Please try again.");
  }
}

function copyUser(user: AdminUser): AdminUser {
  return { ...user, permissions: [...user.permissions] };
}

function copyRole(role: AdminRole): AdminRole {
  return { ...role, permissions: [...role.permissions] };
}

function copyAuditLog(log: AdminAuditLog): AdminAuditLog {
  return { ...log };
}

function copyService(service: AdminServiceStatus): AdminServiceStatus {
  return { ...service };
}

function copyApiPoint(point: AdminApiActivityPoint): AdminApiActivityPoint {
  return { ...point };
}

function copyActivityPoint(point: AdminActivityPoint): AdminActivityPoint {
  return { ...point };
}

function copySystemEvent(event: AdminSystemEvent): AdminSystemEvent {
  return { ...event };
}

function appendAuditLog(
  activity: string,
  actionType: AdminAuditLog["actionType"],
  details: string,
  severity: AdminAuditLog["severity"] = "info",
): void {
  const log: AdminAuditLog = {
    id: `audit-${nextAuditId++}`,
    activity,
    user: MOCK_ADMIN_USER.name,
    userId: MOCK_ADMIN_USER.id,
    timestamp: MOCK_ACTION_TIMESTAMP,
    actionType,
    details,
    severity,
  };
  auditLogs = [log, ...auditLogs];
}

function toRole(role: AdminRole): AdminRole {
  return {
    ...copyRole(role),
    userCount: users.filter((user) => user.role === role.id).length,
  };
}

function findUser(userType: AdminUserType, userId: string): AdminUser | undefined {
  return users.find((user) => user.type === userType && user.id === userId);
}

/** Derive dashboard counts from the same fictional user and activity stores. */
export function calculateAdminDashboardStats(
  customerItems: AdminUser[],
): AdminDashboardStats {
  return {
    totalCustomers: customerItems.length,
    activeAccounts: customerItems
      .filter((user) => user.status === "active")
      .reduce((total, user) => total + (user.accounts ?? 0), 0),
    totalTransactions: MOCK_ADMIN_ACTIVITY.reduce(
      (total, point) => total + point.transactions,
      0,
    ),
    pendingFraudAlerts: MOCK_FRAUD_ALERTS.filter(
      (alert) => alert.status === "open",
    ).length,
  };
}

/** Dashboard metrics and system activity, all supplied by mock data. */
export async function fetchAdminDashboard(): Promise<AdminDashboardData> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return {
    stats: calculateAdminDashboardStats(
      users.filter((user) => user.type === "customer"),
    ),
    activity: MOCK_ADMIN_ACTIVITY.map(copyActivityPoint),
  };
}

/** Customer or employee directory records. */
export async function fetchAdminUsers(
  userType: AdminUserType,
): Promise<AdminUser[]> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return users
    .filter((user) => user.type === userType)
    .map(copyUser)
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** One user profile, or null for an unknown fictional ID. */
export async function fetchAdminUser(
  userType: AdminUserType,
  userId: string,
): Promise<AdminUser | null> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  const user = findUser(userType, userId);
  return user ? copyUser(user) : null;
}

/** Role definitions with counts derived from the current fictional users. */
export async function fetchAdminRoles(): Promise<AdminRole[]> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return roles.map(toRole);
}

/** Fictional audit activity, newest first. */
export async function fetchAdminAuditLogs(): Promise<AdminAuditLog[]> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return [...auditLogs]
    .map(copyAuditLog)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

/** Simulated service health, API activity, and recent system events. */
export async function fetchAdminMonitoring(): Promise<AdminMonitoringData> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  return {
    services: MOCK_ADMIN_SERVICES.map(copyService),
    apiActivity: MOCK_ADMIN_API_ACTIVITY.map(copyApiPoint),
    events: [...MOCK_ADMIN_SYSTEM_EVENTS]
      .map(copySystemEvent)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
  };
}

/** Simulate an active/inactive user status change and record an audit event. */
export async function updateAdminUserStatus(
  input: AdminStatusInput,
): Promise<AdminUser> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  const parsed = statusSchema.safeParse(input);
  if (!parsed.success) throw new Error("Choose a valid user status.");

  const existing = findUser(parsed.data.userType, parsed.data.userId);
  if (!existing) throw new Error("User not found.");
  if (existing.status === parsed.data.status) {
    throw new Error("This user already has that status.");
  }

  const updated: AdminUser = {
    ...existing,
    status: parsed.data.status,
  };
  users = users.map((user) =>
    user.type === updated.type && user.id === updated.id ? updated : user,
  );
  appendAuditLog(
    `${parsed.data.status === "active" ? "Activated" : "Deactivated"} ${updated.name}`,
    "user_management",
    `Mock ${parsed.data.userType} status change; no real account was changed.`,
    parsed.data.status === "inactive" ? "warning" : "info",
  );
  return copyUser(updated);
}

/** Simulate assigning an employee role and updating its permissions. */
export async function updateAdminUserRole(
  input: AdminRoleAssignmentInput,
): Promise<AdminUser> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  const parsed = roleAssignmentSchema.safeParse(input);
  if (!parsed.success) throw new Error("Choose a valid employee role.");
  if (parsed.data.userType !== "employee" || parsed.data.role === "customer") {
    throw new Error("Only employee roles can be assigned to employees.");
  }

  const existing = findUser(parsed.data.userType, parsed.data.userId);
  if (!existing) throw new Error("Employee not found.");
  const role = roles.find((item) => item.id === parsed.data.role);
  if (!role) throw new Error("Role not found.");

  const updated: AdminUser = {
    ...existing,
    role: role.id,
    roleLabel: ADMIN_ROLE_LABELS[role.id],
    permissions: [...role.permissions],
  };
  users = users.map((user) =>
    user.type === updated.type && user.id === updated.id ? updated : user,
  );
  appendAuditLog(
    `${updated.name} assigned ${role.name}`,
    "role_management",
    "Mock role assignment; backend authorization is required for real changes.",
  );
  return copyUser(updated);
}

/** Simulate editing permissions for a non-system role. */
export async function updateAdminRolePermissions(
  input: AdminRolePermissionsInput,
): Promise<AdminRole> {
  await delay(MOCK_LATENCY_MS);
  assertNotFailing();
  const parsed = rolePermissionsSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Select at least one valid permission.");
  }

  const existing = roles.find((role) => role.id === parsed.data.roleId);
  if (!existing) throw new Error("Role not found.");
  if (existing.isSystem) {
    throw new Error("System roles cannot be edited in this demo.");
  }

  const permissions = [...new Set(parsed.data.permissions)];
  const updated: AdminRole = { ...existing, permissions };
  roles = roles.map((role) => (role.id === updated.id ? updated : role));
  users = users.map((user) =>
    user.role === updated.id
      ? { ...user, permissions: [...permissions] }
      : user,
  );
  appendAuditLog(
    `${existing.name} permissions updated`,
    "role_management",
    "Mock permission change; no production access policy was modified.",
  );
  return toRole(updated);
}

/** UI-facing contract; replace this object with an HTTP adapter for the backend. */
export interface AdminService {
  fetchDashboard(): Promise<AdminDashboardData>;
  fetchUsers(userType: AdminUserType): Promise<AdminUser[]>;
  fetchUser(
    userType: AdminUserType,
    userId: string,
  ): Promise<AdminUser | null>;
  fetchRoles(): Promise<AdminRole[]>;
  fetchAuditLogs(): Promise<AdminAuditLog[]>;
  fetchMonitoring(): Promise<AdminMonitoringData>;
  updateStatus(input: AdminStatusInput): Promise<AdminUser>;
  assignRole(input: AdminRoleAssignmentInput): Promise<AdminUser>;
  updateRolePermissions(input: AdminRolePermissionsInput): Promise<AdminRole>;
}

export const adminService: AdminService = {
  fetchDashboard: fetchAdminDashboard,
  fetchUsers: fetchAdminUsers,
  fetchUser: fetchAdminUser,
  fetchRoles: fetchAdminRoles,
  fetchAuditLogs: fetchAdminAuditLogs,
  fetchMonitoring: fetchAdminMonitoring,
  updateStatus: updateAdminUserStatus,
  assignRole: updateAdminUserRole,
  updateRolePermissions: updateAdminRolePermissions,
};
