import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Bell, ChevronDown, LogOut, Menu, Receipt, Search, Settings } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { MOCK_CUSTOMER, MOCK_NOTIFICATIONS } from "@/mocks/dashboard.mock";
import { cn } from "@/lib/utils";

interface TopBarProps {
  /** Opens the mobile navigation drawer. */
  onOpenMenu: () => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function TopBar({ onOpenMenu }: TopBarProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const searchQuery = searchParams.get("q") ?? "";
  const unreadCount = notifications.filter((item) => !item.read).length;

  /** Dashboard search drives the `?q=` param, which filters the overview. */
  function handleSearch(value: string) {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set("q", value);
        else next.delete("q");
        return next;
      },
      { replace: true },
    );
  }

  function markAllRead() {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true })),
    );
  }

  function markRead(id: string) {
    setNotifications((previous) =>
      previous.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="rounded-md p-2 text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted-foreground sm:text-sm">
            {getGreeting()},
          </p>
          <h1 className="truncate text-base font-semibold tracking-tight sm:text-lg">
            Welcome back, {MOCK_CUSTOMER.firstName}
          </h1>
        </div>

        {/* Search wraps to its own row on mobile (order-last) */}
        <div className="order-last w-full sm:order-none sm:w-auto sm:flex-none">
          <label htmlFor="dashboard-search" className="sr-only">
            Search transactions
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="dashboard-search"
              type="search"
              placeholder="Search transactions…"
              value={searchQuery}
              onChange={(event) => handleSearch(event.target.value)}
              className="h-10 w-full bg-background pl-9 sm:w-60"
            />
          </div>
        </div>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={
                unreadCount > 0
                  ? `Notifications, ${unreadCount} unread`
                  : "Notifications"
              }
              className="relative rounded-md p-2 text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span
                  className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-none text-destructive-foreground"
                  aria-hidden="true"
                >
                  {unreadCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 p-0">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Notifications</span>
              {unreadCount > 0 && (
                <span className="text-xs font-normal text-muted-foreground">
                  {unreadCount} new
                </span>
              )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />

            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                You&apos;re all caught up.
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto">
                {notifications.map((item) => (
                  <DropdownMenuItem
                    key={item.id}
                    asChild
                    className="rounded-none px-0 py-0 focus:bg-accent"
                  >
                    <Link
                      to={item.route}
                      onClick={() => markRead(item.id)}
                      className="flex w-full items-start gap-2.5 px-3 py-2.5"
                    >
                      <span
                        className={cn(
                          "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                          item.read ? "bg-transparent" : "bg-brand-500",
                        )}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block truncate text-sm",
                            !item.read && "font-semibold text-foreground",
                          )}
                        >
                          {item.title}
                        </span>
                        <span className="block text-xs leading-relaxed text-muted-foreground">
                          {item.description}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-muted-foreground/80">
                          {item.time}
                        </span>
                      </span>
                    </Link>
                  </DropdownMenuItem>
                ))}
              </div>
            )}

            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={markAllRead}
              disabled={unreadCount === 0}
              className="justify-center text-xs font-medium text-primary focus:text-primary"
            >
              Mark all as read
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Open profile menu"
              className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-white"
                aria-hidden="true"
              >
                {MOCK_CUSTOMER.initials}
              </span>
              <span className="hidden text-left md:block">
                <span className="block text-sm font-medium leading-tight">
                  {MOCK_CUSTOMER.fullName}
                </span>
                <span className="block text-xs leading-tight text-muted-foreground">
                  {MOCK_CUSTOMER.tier}
                </span>
              </span>
              <ChevronDown
                className="hidden h-4 w-4 text-muted-foreground md:block"
                aria-hidden="true"
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="font-normal">
              <span className="block font-semibold">{MOCK_CUSTOMER.fullName}</span>
              <span className="block truncate text-xs font-normal text-muted-foreground">
                {MOCK_CUSTOMER.email}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/dashboard/settings">
                <Settings aria-hidden="true" />
                Profile settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/dashboard/transactions">
                <Receipt aria-hidden="true" />
                Statements
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              asChild
              className="text-destructive focus:text-destructive"
            >
              <Link to="/login">
                <LogOut aria-hidden="true" />
                Log out
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
