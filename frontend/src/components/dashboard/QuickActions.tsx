import {
  ArrowLeftRight,
  ArrowUpRight,
  FileText,
  PieChart,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface QuickAction {
  label: string;
  description: string;
  path: string;
  icon: LucideIcon;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    label: "Transfer Money",
    description: "Send funds",
    path: "/dashboard/transfers",
    icon: ArrowLeftRight,
  },
  {
    label: "Add Beneficiary",
    description: "Save a payee",
    path: "/dashboard/beneficiaries",
    icon: UserPlus,
  },
  {
    label: "View Statements",
    description: "Download PDFs",
    path: "/dashboard/transactions",
    icon: FileText,
  },
  {
    label: "Manage Budgets",
    description: "Set category limits",
    path: "/dashboard/budgets",
    icon: PieChart,
  },
];

/** Shortcut tiles that navigate to their module routes. */
export function QuickActions() {
  return (
    <nav
      aria-label="Quick actions"
      className="grid grid-cols-2 gap-3 xl:grid-cols-4"
    >
      {QUICK_ACTIONS.map(({ label, description, path, icon: Icon }) => (
        <Link
          key={path}
          to={path}
          className={cn(
            "group flex items-center gap-3 rounded-xl border bg-card p-4 shadow-xs transition-colors",
            "hover:border-primary/40 hover:bg-accent/60",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
          )}
        >
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100"
            aria-hidden="true"
          >
            <Icon className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">
              {label}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {description}
            </span>
          </span>
          <ArrowUpRight
            className="ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
            aria-hidden="true"
          />
        </Link>
      ))}
    </nav>
  );
}
