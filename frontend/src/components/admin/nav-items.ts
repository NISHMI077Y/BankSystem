import {
  Activity,
  Briefcase,
  LayoutDashboard,
  ScrollText,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface AdminNavItem {
  label: string;
  path: string;
  icon: LucideIcon;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    label: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Users",
    path: "/admin/users",
    icon: Users,
  },
  {
    label: "Employees",
    path: "/admin/employees",
    icon: Briefcase,
  },
  {
    label: "Roles",
    path: "/admin/roles",
    icon: ShieldCheck,
  },
  {
    label: "Audit logs",
    path: "/admin/audit-logs",
    icon: ScrollText,
  },
  {
    label: "System monitoring",
    path: "/admin/system-monitoring",
    icon: Activity,
  },
];
