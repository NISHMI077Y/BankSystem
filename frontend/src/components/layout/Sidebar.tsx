import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { NavLink } from "react-router-dom";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";
import { LOGOUT_ITEM, NAV_ITEMS, type NavItem } from "./nav-items";

interface SidebarNavProps {
  className?: string;
  /** Called after a link is clicked (used to close the mobile drawer). */
  onNavigate?: () => void;
}

function SidebarNavLink({
  item,
  onNavigate,
}: {
  item: NavItem;
  onNavigate?: () => void;
}) {
  return (
    <NavLink
      to={item.path}
      end={item.path === "/dashboard"}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/70",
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
              className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500"
              aria-hidden="true"
            />
          )}
        </>
      )}
    </NavLink>
  );
}

/** Shared nav list used by the desktop sidebar and the mobile drawer. */
export function SidebarNav({ className, onNavigate }: SidebarNavProps) {
  return (
    <nav
      aria-label="Primary"
      className={cn("flex flex-1 flex-col gap-1 px-3 py-4", className)}
    >
      {NAV_ITEMS.map((item) => (
        <SidebarNavLink key={item.path} item={item} onNavigate={onNavigate} />
      ))}
      <div className="mt-auto pt-4">
        <div className="mx-1 mb-3 border-t border-white/10" />
        <SidebarNavLink item={LOGOUT_ITEM} onNavigate={onNavigate} />
      </div>
    </nav>
  );
}

/** Fixed desktop sidebar (lg and up). */
export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/5 bg-navy-900 lg:flex">
      <div className="flex h-16 shrink-0 items-center border-b border-white/5 px-5 text-white">
        <Logo />
      </div>
      <SidebarNav />
      <p className="px-5 pb-4 text-[11px] leading-relaxed text-navy-400">
        Simulated data · Demo build
      </p>
    </aside>
  );
}

/** Mobile/tablet navigation drawer, opened from the top bar. */
export function MobileSidebar({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-sm" />
        <DialogPrimitive.Content
          aria-label="Navigation menu"
          className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-navy-900 text-white shadow-2xl focus:outline-none [&>button]:hidden"
        >
          <DialogPrimitive.Title className="sr-only">
            Navigation menu
          </DialogPrimitive.Title>
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/5 px-5">
            <Logo />
            <DialogPrimitive.Close
              type="button"
              aria-label="Close navigation menu"
              className="rounded-md p-2 text-navy-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/70"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>
          <SidebarNav onNavigate={() => onOpenChange(false)} />
          <p className="px-5 pb-4 text-[11px] text-navy-400">
            Simulated data · Demo build
          </p>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
