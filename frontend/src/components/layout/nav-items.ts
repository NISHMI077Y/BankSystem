import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  LogOut,
  PieChart,
  PiggyBank,
  Receipt,
  Settings,
  Sparkles,
  UserPlus,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
}

/** Primary sidebar navigation for the customer portal. */
export const NAV_ITEMS: NavItem[] = [
  { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { label: "My Accounts", path: "/dashboard/accounts", icon: Wallet },
  { label: "Transfer Money", path: "/dashboard/transfers", icon: ArrowLeftRight },
  { label: "Beneficiaries", path: "/dashboard/beneficiaries", icon: UserPlus },
  { label: "Transactions", path: "/dashboard/transactions", icon: Receipt },
  { label: "Financial Analytics", path: "/dashboard/analytics", icon: BarChart3 },
  { label: "Budget Management", path: "/dashboard/budgets", icon: PieChart },
  { label: "Savings Goals", path: "/dashboard/savings", icon: PiggyBank },
  { label: "AI Assistant", path: "/dashboard/assistant", icon: Sparkles },
  { label: "Settings", path: "/dashboard/settings", icon: Settings },
];

/** Logout is rendered separately at the bottom of the sidebar. */
export const LOGOUT_ITEM: NavItem = {
  label: "Logout",
  path: "/login",
  icon: LogOut,
};
