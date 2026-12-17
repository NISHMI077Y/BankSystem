import { useState } from "react";
import { Outlet } from "react-router-dom";
import { MobileSidebar, Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

/**
 * Customer portal shell: fixed navy sidebar (desktop), navigation drawer
 * (mobile), sticky top bar, and the routed page content.
 */
export function DashboardLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Sidebar />
      <MobileSidebar open={mobileNavOpen} onOpenChange={setMobileNavOpen} />

      <div className="lg:pl-64">
        <TopBar onOpenMenu={() => setMobileNavOpen(true)} />
        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8"
        >
          <Outlet />
        </main>
        <footer className="pb-8 pt-2 text-center text-xs text-muted-foreground">
          Simulated data · NEXUS BANK demo environment — no real accounts or
          money.
        </footer>
      </div>
    </div>
  );
}
