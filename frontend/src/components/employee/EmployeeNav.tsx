import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import type { EmployeeRole } from "@/types/employee.types";
import { getEmployeeNavItems } from "./nav-items";

interface EmployeeNavProps {
  role: EmployeeRole;
  onNavigate?: () => void;
  ariaLabel?: string;
  className?: string;
}

/** Shared role-filtered navigation for desktop and the mobile drawer. */
export function EmployeeNav({
  role,
  onNavigate,
  ariaLabel = "Employee navigation",
  className,
}: EmployeeNavProps) {
  const items = getEmployeeNavItems(role);

  return (
    <nav
      aria-label={ariaLabel}
      className={cn("flex flex-1 flex-col gap-1 px-3 py-4", className)}
    >
      <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-navy-400">
        Employee workspace
      </p>
      {items.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === "/employee/dashboard"}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/70",
              isActive
                ? "bg-white/10 text-white"
                : "text-navy-300 hover:bg-white/5 hover:text-white",
            )
          }
        >
          {({ isActive }) => (
            <>
              <item.icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0",
                  isActive ? "text-brand-400" : "text-navy-400 group-hover:text-white",
                )}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
              {isActive && (
                <span
                  className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-500"
                  aria-hidden="true"
                />
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
