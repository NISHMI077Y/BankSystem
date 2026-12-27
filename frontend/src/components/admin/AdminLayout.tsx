/**
 * Separate super admin shell. Navigation and identity are presentational demo
 * state only; they do not protect routes or replace backend authorization.
 */

import { useState } from "react";
import { Outlet } from "react-router-dom";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Menu, ShieldCheck, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import { MOCK_ADMIN_USER } from "@/mocks/admin.mock";
import { AdminMockNotice } from "./AdminMockNotice";
import { AdminNav } from "./AdminNav";

function AdminSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/5 bg-navy-950 text-white lg:flex">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/5 px-5">
        <Logo />
        <span className="rounded-full bg-white/10 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-brand-300">
          Super admin
        </span>
      </div>
      <AdminNav />
      <div className="mx-3 mb-4 rounded-lg border border-white/10 bg-white/5 p-3">
        <div className="flex items-center gap-2 text-xs font-medium text-navy-200">
          <ShieldCheck className="h-4 w-4 text-brand-400" aria-hidden="true" />
          Demo administration
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-navy-400">
          Simulated controls only. Backend authorization is required for real access.
        </p>
      </div>
      <div className="mt-auto border-t border-white/5 px-5 py-4">
        <p className="text-sm font-medium">{MOCK_ADMIN_USER.name}</p>
        <p className="mt-0.5 text-xs text-navy-400">
          {MOCK_ADMIN_USER.roleLabel} · Fictional admin
        </p>
      </div>
    </aside>
  );
}

function AdminMobileSidebar({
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
          aria-label="Admin navigation menu"
          className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-navy-950 text-white shadow-2xl focus:outline-none [&>button]:hidden"
        >
          <DialogPrimitive.Title className="sr-only">
            Admin navigation
          </DialogPrimitive.Title>
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/5 px-5">
            <Logo />
            <DialogPrimitive.Close
              type="button"
              aria-label="Close admin navigation"
              className="rounded-md p-2 text-navy-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/70"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>
          <AdminNav
            ariaLabel="Admin navigation links"
            onNavigate={() => onOpenChange(false)}
          />
          <div className="mx-3 mb-4 rounded-lg border border-white/10 bg-white/5 p-3 text-[11px] leading-relaxed text-navy-400">
            Simulated administration only. Backend authorization is required.
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** Admin-focused navigation layout with a responsive mobile drawer. */
export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg"
      >
        Skip to admin content
      </a>
      <AdminSidebar />
      <AdminMobileSidebar open={mobileOpen} onOpenChange={setMobileOpen} />
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
          <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin navigation"
              className="rounded-md p-2 text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium uppercase tracking-wide text-brand-600">
                Super admin portal
              </p>
              <h1 className="truncate text-base font-semibold tracking-tight sm:text-lg">
                {MOCK_ADMIN_USER.name}
              </h1>
            </div>
            <Badge variant="warning">Simulated</Badge>
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-white"
              aria-hidden="true"
            >
              {MOCK_ADMIN_USER.initials}
            </span>
          </div>
        </header>
        <main
          id="admin-main-content"
          className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8"
        >
          <AdminMockNotice />
          <Outlet />
        </main>
        <footer className="px-4 pb-8 pt-2 text-center text-xs leading-relaxed text-muted-foreground">
          Fictional admin data · No production monitoring or user administration.
          Backend authorization is required.
        </footer>
      </div>
    </div>
  );
}
