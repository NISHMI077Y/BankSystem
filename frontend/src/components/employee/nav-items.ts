import {
  LayoutDashboard,
  ShieldAlert,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { EmployeeRole } from "@/types/employee.types";

export interface EmployeeNavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  roles: readonly EmployeeRole[];
}

export const EMPLOYEE_ROLE_LABELS: Record<EmployeeRole, string> = {
  operations: "Operations",
  relationship_manager: "Relationship manager",
};

/** Navigation is filtered for the demo role preview, never used as a guard. */
export const EMPLOYEE_NAV_ITEMS: EmployeeNavItem[] = [
  {
    label: "Overview",
    path: "/employee/dashboard",
    icon: LayoutDashboard,
    roles: ["operations", "relationship_manager"],
  },
  {
    label: "Customers",
    path: "/employee/customers",
    icon: Users,
    roles: ["operations", "relationship_manager"],
  },
  {
    label: "Verifications",
    path: "/employee/verifications",
    icon: ShieldCheck,
    roles: ["operations"],
  },
  {
    label: "Fraud alerts",
    path: "/employee/fraud",
    icon: ShieldAlert,
    roles: ["operations", "relationship_manager"],
  },
];

export function getEmployeeNavItems(
  role: EmployeeRole,
): EmployeeNavItem[] {
  return EMPLOYEE_NAV_ITEMS.filter((item) => item.roles.includes(role));
}
