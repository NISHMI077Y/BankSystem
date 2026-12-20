/**
 * Headless smoke test for Screen 03 (Customer Dashboard).
 * Exercises the real <App />: routing, error/loading/empty states, search
 * filtering, sidebar navigation, notifications + profile dropdowns, quick
 * actions, the mobile drawer, and logout.
 *
 * Run from frontend/ (jsdom is a test-only, unsaved dependency):
 *   npm install --no-save jsdom
 *   npx esbuild tests/dashboard-smoke.tsx --bundle --format=esm --platform=node \
 *     --jsx=automatic --define:process.env.NODE_ENV='"development"' \
 *     --external:jsdom --outfile=dist/dashboard-smoke.mjs
 *   node dist/dashboard-smoke.mjs
 */
import "./setup-dom";

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "@/App";
import { __simulateDashboardFailure } from "@/services/dashboard.service";

const doc = (globalThis as unknown as { document: Document }).document;
const win = (globalThis as unknown as { window: Window }).window;

let failures = 0;
function ok(condition: unknown, message: string) {
  if (condition) {
    console.log(`  PASS  ${message}`);
  } else {
    failures += 1;
    console.error(`  FAIL  ${message}`);
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Poll a DOM predicate inside short act-wrapped intervals. */
async function waitFor(
  predicate: () => boolean,
  message: string,
  timeoutMs = 5000,
): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    if (predicate()) {
      ok(true, message);
      return true;
    }
    if (Date.now() >= deadline) {
      ok(false, message);
      return false;
    }
    await act(async () => {
      await sleep(100);
    });
  }
}

/** Full pointer/mouse click sequence — mirrors a real user click. */
function click(element: Element) {
  const options = { bubbles: true, cancelable: true, button: 0 };
  element.dispatchEvent(new win.MouseEvent("pointerdown", options));
  element.dispatchEvent(new win.MouseEvent("mousedown", options));
  element.dispatchEvent(new win.MouseEvent("pointerup", options));
  element.dispatchEvent(new win.MouseEvent("mouseup", options));
  element.dispatchEvent(new win.MouseEvent("click", options));
}

async function clickAndSettle(element: Element, ms = 200) {
  await act(async () => {
    click(element);
    await sleep(ms);
  });
}

function setInputValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    win.HTMLInputElement.prototype,
    "value",
  )!.set!;
  setter.call(input, value);
  input.dispatchEvent(new win.Event("input", { bubbles: true }));
}

function findButton(text: string): HTMLButtonElement | null {
  return (
    Array.from(doc.querySelectorAll("button")).find((button) =>
      button.textContent?.includes(text),
    ) ?? null
  );
}

function findLink(selector: string): HTMLAnchorElement | null {
  return doc.querySelector<HTMLAnchorElement>(selector);
}

function findAnchor(text: string): HTMLAnchorElement | null {
  return (
    Array.from(doc.querySelectorAll("a")).find((anchor) =>
      anchor.textContent?.includes(text),
    ) ?? null
  );
}

function menuItem(text: string): Element | null {
  return (
    Array.from(doc.querySelectorAll('[role="menuitem"]')).find((item) =>
      item.textContent?.includes(text),
    ) ?? null
  );
}

const hasSkeleton = () =>
  Boolean(doc.querySelector('[aria-label="Loading dashboard"]'));

async function main() {
  win.history.pushState({}, "", "/dashboard");
  const root: Root = createRoot(doc.getElementById("root")!);

  console.log("\n=== Screen 03: error + loading states ===");
  __simulateDashboardFailure(true);
  await act(async () => {
    root.render(<App />);
  });

  // Initial state before the request settles: loading skeleton.
  await waitFor(hasSkeleton, "loading skeleton shown while fetching", 2000);
  await waitFor(
    () => doc.body.textContent?.includes("Couldn't load your dashboard") ?? false,
    "error state shown when the fetch fails",
  );
  ok(
    doc.body.textContent?.includes("Unable to load your financial overview"),
    "error message displayed",
  );
  ok(Boolean(findButton("Try again")), "retry button present");

  // Retry with the failure flag cleared → skeleton → data.
  __simulateDashboardFailure(false);
  await clickAndSettle(findButton("Try again")!, 100);
  await waitFor(hasSkeleton, "loading skeleton shown during retry", 2000);
  await waitFor(
    () => doc.body.textContent?.includes("Total Balance") ?? false,
    "dashboard data rendered after successful retry",
  );

  console.log("\n=== Screen 03: dashboard content ===");
  ok(
    doc.body.textContent?.includes("Welcome back, Nimesh"),
    "welcome message in top bar",
  );
  ok(doc.body.textContent?.includes("LKR 1,250,000.00"), "Total Balance value");
  ok(
    doc.body.textContent?.includes("LKR 185,000.00") &&
      doc.body.textContent?.includes("LKR 72,500.00") &&
      doc.body.textContent?.includes("LKR 450,000.00"),
    "income / expenses / savings values",
  );

  ok(
    doc.body.textContent?.includes("Primary Savings Account") &&
      doc.body.textContent?.includes("•••• 4821") &&
      doc.body.textContent?.includes("Current Account") &&
      doc.body.textContent?.includes("•••• 7309"),
    "account overview with masked numbers",
  );
  ok(
    doc.body.textContent?.includes("LKR 850,000.00") &&
      doc.body.textContent?.includes("LKR 400,000.00"),
    "available balances shown",
  );

  ok(
    doc.body.textContent?.includes("Income vs Expenses"),
    "financial chart card rendered",
  );
  ok(
    Boolean(doc.querySelector(".recharts-wrapper")),
    "Recharts container rendered",
  );
  ok(doc.body.textContent?.includes("Dec"), "six-month data plotted (month labels)");

  const tableRows = doc.querySelectorAll("tbody tr");
  ok(tableRows.length === 7, `recent transactions table (${tableRows.length}/7 rows)`);
  ok(
    doc.body.textContent?.includes("Completed") &&
      doc.body.textContent?.includes("Pending") &&
      doc.body.textContent?.includes("Failed"),
    "transaction statuses rendered",
  );

  const sidebarLinks = doc.querySelectorAll('nav[aria-label="Primary"] a');
  ok(sidebarLinks.length === 11, `sidebar has 11 items (${sidebarLinks.length})`);

  const quickActionLinks = doc.querySelectorAll(
    'nav[aria-label="Quick actions"] a',
  );
  ok(quickActionLinks.length === 4, "four quick actions present");

  console.log("\n=== Screen 03: search filter + empty state ===");
  await act(async () =>
    setInputValue(doc.querySelector<HTMLInputElement>("#dashboard-search")!, "zzzz"),
  );
  await act(async () => {});
  ok(
    doc.body.textContent?.includes("No transactions found"),
    "empty state when search matches nothing",
  );
  ok(Boolean(findButton("Clear search")), "clear search action offered");

  await clickAndSettle(findButton("Clear search")!, 150);
  ok(
    doc.querySelectorAll("tbody tr").length === 7,
    "clear search restores all transactions",
  );

  await act(async () =>
    setInputValue(
      doc.querySelector<HTMLInputElement>("#dashboard-search")!,
      "Keells",
    ),
  );
  await act(async () => {});
  ok(
    doc.querySelectorAll("tbody tr").length === 1 &&
      doc.body.textContent?.includes("Keells Supermarket"),
    "search filters transactions (Keells → 1 row)",
  );
  await act(async () =>
    setInputValue(doc.querySelector<HTMLInputElement>("#dashboard-search")!, ""),
  );
  await act(async () => {});

  console.log("\n=== Screen 03: notifications dropdown ===");
  const bell = doc.querySelector<HTMLButtonElement>(
    'button[aria-label="Notifications, 3 unread"]',
  );
  ok(Boolean(bell), "bell shows unread badge (3)");
  await clickAndSettle(bell!, 150);
  await waitFor(
    () => doc.body.textContent?.includes("Salary credit received") ?? false,
    "notifications list opens with items",
  );

  const notifItem = menuItem("Salary credit received");
  ok(Boolean(notifItem), "notification item clickable");
  await clickAndSettle(notifItem!, 250);
  await waitFor(
    () =>
      win.location.pathname === "/transactions" &&
      Boolean(
        doc.querySelector(
          'input[placeholder="Search description or reference"]',
        ),
      ),
    "notification opens the transaction history",
  );

  // Back to overview, then mark everything as read.
  await clickAndSettle(
    findLink('nav[aria-label="Primary"] a[href="/dashboard"]')!,
    300,
  );
  await waitFor(
    () => doc.body.textContent?.includes("Total Balance") ?? false,
    "returns to dashboard overview",
  );
  const bell2 = doc.querySelector<HTMLButtonElement>(
    'button[aria-label="Notifications, 2 unread"]',
  );
  ok(Boolean(bell2), "unread count decreased after reading one (2 left)");
  await clickAndSettle(bell2!, 150);
  const markAll = menuItem("Mark all as read");
  ok(Boolean(markAll), "mark-all-as-read action present");
  await clickAndSettle(markAll!, 200);
  ok(
    Boolean(doc.querySelector('button[aria-label="Notifications"]')),
    "badge cleared after marking all read",
  );

  console.log("\n=== Screen 03: sidebar navigation + quick actions ===");
  await clickAndSettle(
    findLink('nav[aria-label="Primary"] a[href="/transfers"]')!,
    400,
  );
  await waitFor(
    () =>
      win.location.pathname === "/transfers" &&
      (doc.body.textContent?.includes("Transfer Money") ?? false) &&
      (doc.body.textContent?.includes("Simulated") ?? false),
    "sidebar link opens the money transfer module",
  );
  await clickAndSettle(
    findLink('nav[aria-label="Primary"] a[href="/dashboard"]')!,
    400,
  );
  await waitFor(
    () => win.location.pathname === "/dashboard",
    "sidebar Overview returns to the dashboard",
  );

  await clickAndSettle(
    doc.querySelector<HTMLAnchorElement>(
      'nav[aria-label="Quick actions"] a[href="/dashboard/budgets"]',
    )!,
    250,
  );
  ok(
    win.location.pathname === "/dashboard/budgets" &&
      (doc.body.textContent?.includes("Budget Management") ?? false),
    "quick action navigates to its route",
  );
  await clickAndSettle(
    findLink('nav[aria-label="Primary"] a[href="/dashboard"]')!,
    300,
  );
  await waitFor(
    () => doc.body.textContent?.includes("Total Balance") ?? false,
    "overview restored after quick-action detour",
  );

  console.log("\n=== Screen 03: mobile drawer ===");
  await clickAndSettle(
    doc.querySelector<HTMLButtonElement>(
      'button[aria-label="Open navigation menu"]',
    )!,
    200,
  );
  await waitFor(
    () => Boolean(doc.querySelector('[role="dialog"]')),
    "mobile navigation drawer opens",
  );
  const drawer = doc.querySelector('[role="dialog"]')!;
  ok(
    drawer.querySelectorAll("a").length >= 11,
    "drawer contains all navigation links",
  );
  await clickAndSettle(
    doc.querySelector<HTMLButtonElement>(
      'button[aria-label="Close navigation menu"]',
    )!,
    200,
  );
  await waitFor(
    () => !doc.querySelector('[role="dialog"]'),
    "drawer closes via close button",
  );

  console.log("\n=== Screen 03: profile dropdown + logout ===");
  await clickAndSettle(
    doc.querySelector<HTMLButtonElement>(
      'button[aria-label="Open profile menu"]',
    )!,
    150,
  );
  await waitFor(
    () =>
      (doc.body.textContent?.includes("Profile settings") ?? false) &&
      (doc.body.textContent?.includes("Log out") ?? false),
    "profile dropdown opens with actions",
  );
  await clickAndSettle(menuItem("Profile settings")!, 250);
  ok(
    win.location.pathname === "/dashboard/settings" &&
      (doc.body.textContent?.includes("Settings") ?? false),
    "profile settings navigates to settings placeholder",
  );

  await clickAndSettle(
    doc.querySelector<HTMLButtonElement>(
      'button[aria-label="Open profile menu"]',
    )!,
    150,
  );
  await waitFor(
    () => Boolean(menuItem("Log out")),
    "profile dropdown reopens",
  );
  await clickAndSettle(menuItem("Log out")!, 300);
  await waitFor(
    () => win.location.pathname === "/login",
    "log out returns to the login screen",
  );

  await act(async () => root.unmount());

  console.log(
    failures === 0
      ? "\nALL CHECKS PASSED ✅"
      : `\n${failures} CHECK(S) FAILED ❌`,
  );
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error("SMOKE TEST CRASHED:", error);
  process.exit(1);
});
