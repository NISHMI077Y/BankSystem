/** Shared contracts for the fictional super admin portal. */

import type { CustomerSegment } from "./employee.types";

export type AdminUserType = "customer" | "employee";
export type AdminUserStatus = "active" | "inactive";
export type AdminRoleId =
  | "super_admin"
  | "operations"
  | "relationship_manager"
  | "auditor"
  | "customer";

export interface AdminUser {
  id: string;
  type: AdminUserType;
  name: string;
  initials: string;
  email: string;
  phone: string;
  status: AdminUserStatus;
  role: AdminRoleId;
  roleLabel: string;
  createdAt: string;
  lastActive: string;
  location: string;
  segment?: CustomerSegment;
  accounts?: number;
  department?: string;
  permissions: string[];
}

export interface AdminRole {
  id: AdminRoleId;
  name: string;
  description: string;
  permissions: string[];
  userCount: number;
  isSystem: boolean;
}

export type AdminActionType =
  | "authentication"
  | "user_management"
  | "role_management"
  | "fraud_review"
  | "system"
  | "transaction";

export type AdminEventSeverity = "info" | "warning" | "error";

export interface AdminAuditLog {
  id: string;
  activity: string;
  user: string;
  userId: string;
  timestamp: string;
  actionType: AdminActionType;
  details: string;
  severity: AdminEventSeverity;
}

export interface AdminDashboardStats {
  totalCustomers: number;
  activeAccounts: number;
  totalTransactions: number;
  pendingFraudAlerts: number;
}

export interface AdminActivityPoint {
  label: string;
  transactions: number;
  requests: number;
}

export interface AdminDashboardData {
  stats: AdminDashboardStats;
  activity: AdminActivityPoint[];
}

export type AdminServiceHealth = "operational" | "degraded" | "offline";

export interface AdminServiceStatus {
  id: string;
  name: string;
  description: string;
  status: AdminServiceHealth;
  uptime: string;
  latencyMs: number | null;
  lastChecked: string;
}

export interface AdminApiActivityPoint {
  label: string;
  requests: number;
  errors: number;
}

export interface AdminSystemEvent {
  id: string;
  message: string;
  service: string;
  timestamp: string;
  severity: AdminEventSeverity;
}

export interface AdminMonitoringData {
  services: AdminServiceStatus[];
  apiActivity: AdminApiActivityPoint[];
  events: AdminSystemEvent[];
}

export interface AdminStatusInput {
  userType: AdminUserType;
  userId: string;
  status: AdminUserStatus;
}

export interface AdminRoleAssignmentInput {
  userType: AdminUserType;
  userId: string;
  role: AdminRoleId;
}

export interface AdminRolePermissionsInput {
  roleId: AdminRoleId;
  permissions: string[];
}
