import "../tests/setup-dom.ts";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "@/App";
import {
  MOCK_ADMIN_CUSTOMERS,
  MOCK_ADMIN_EMPLOYEES,
  MOCK_ADMIN_ROLES,
} from "@/mocks/admin.mock";
import {
  __simulateAdminFailure,
  calculateAdminDashboardStats,
} from "@/services/admin.service";

const win = (globalThis as unknown as { window: Window }).window;
const doc = (globalThis as unknown as { document: Document }).document;

Object.defineProperty(win, "innerWidth", { configurable: true, value: 1280 });
Object.defineProperty(win, "innerHeight", { configurable: true, value: 800 });
win.scrollTo = () => {};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(
  predicate: () => boolean,
  message: string,
  timeoutMs = 6000,
) {
  const start = performance.now();
  while (!predicate()) {
    if (performance.now() - start > timeoutMs) {
      throw new Error(`waitFor failed: ${message}`);
    }
    await sleep(25);
  }
}

function query<T extends HTMLElement = HTMLElement>(selector: string): T | null {
  return doc.querySelector(selector) as T | null;
}
function queryAll(selector: string): HTMLElement[] {
  return Array.from(doc.querySelectorAll(selector)) as HTMLElement[];
}
function includes(text: string): boolean {
  return doc.body.textContent?.includes(text) ?? false;
}
function findButton(text: string): HTMLButtonElement | null {
  return (
    queryAll("button").find((button) => button.textContent?.trim() === text) ??
    null
  );
}
function findButtonWithin(
  container: HTMLElement | null,
  text: string,
): HTMLButtonElement | null {
  if (!container) return null;
  return (
    (Array.from(container.querySelectorAll("button")) as HTMLButtonElement[]).find(
      (button) => button.textContent?.trim() === text,
    ) ?? null
  );
}
function statValue(stat: string): string | null {
  return (
    query(`[data-stat="${stat}"] [data-stat-value]`)?.textContent?.trim() ??
    null
  );
}
function userIds(): string[] {
  return [
    ...new Set(
      queryAll("[data-user-id]").map((element) =>
        element.getAttribute("data-user-id"),
      ),
    ),
  ].filter((id): id is string => Boolean(id));
}
function roleCard(roleId: string): HTMLElement | null {
  return query(`[data-role-id="${roleId}"]`);
}
function serviceCard(serviceId: string): HTMLElement | null {
  return query(`[data-service-id="${serviceId}"]`);
}

async function clickAndSettle(
  element: HTMLElement | null,
  settleMs = 0,
): Promise<boolean> {
  if (!element) return false;
  await act(async () => {
    element.click();
    if (settleMs > 0) await sleep(settleMs);
  });
  return true;
}

function setInputValue(selector: string, value: string, label: string): void {
  const input = query<HTMLInputElement>(selector);
  if (!input) throw new Error(`${label} input not found`);
  const setter = Object.getOwnPropertyDescriptor(
    win.HTMLInputElement.prototype,
    "value",
  )!.set!;
  act(() => {
    setter.call(input, value);
    input.dispatchEvent(new win.Event("input", { bubbles: true }));
  });
}

function setSelectValue(
  selector: string,
  value: string,
  label: string,
): void {
  const select = query<HTMLSelectElement>(selector);
  if (!select) throw new Error(`${label} select not found`);
  const setter = Object.getOwnPropertyDescriptor(
    win.HTMLSelectElement.prototype,
    "value",
  )!.set!;
  act(() => {
    setter.call(select, value);
    select.dispatchEvent(new win.Event("change", { bubbles: true }));
  });
}

let root: Root | null = null;
async function renderApp(initialPath: string): Promise<void> {
  win.history.pushState({}, "", initialPath);
  await act(async () => {
    root?.unmount();
    doc.body.innerHTML = "";
    const container = doc.createElement("div");
    doc.body.appendChild(container);
    root = createRoot(container);
    root.render(<App />);
    await sleep(50);
  });
}

const results: Array<{ name: string; passed: boolean; error?: string }> = [];
function ok(passed: boolean, name: string, error?: unknown): void {
  results.push({
    name,
    passed,
    error: passed ? undefined : String(error ?? ""),
  });
}

function runFixtureChecks(): void {
  const stats = calculateAdminDashboardStats(MOCK_ADMIN_CUSTOMERS);
  ok(
    stats.totalCustomers === 8 &&
      stats.activeAccounts === 10 &&
      stats.totalTransactions === 1284 &&
      stats.pendingFraudAlerts === 2,
    "admin dashboard statistics are derived from fictional stores",
  );
  ok(
    MOCK_ADMIN_CUSTOMERS.length === 8 &&
      MOCK_ADMIN_EMPLOYEES.length === 5 &&
      MOCK_ADMIN_ROLES.length === 5 &&
      [...MOCK_ADMIN_CUSTOMERS, ...MOCK_ADMIN_EMPLOYEES].every((user) =>
        user.email.endsWith("@nexusbank.demo"),
      ),
    "admin fixtures contain fictional customers, employees, and roles",
  );
}

async function main(): Promise<void> {
  try {
    runFixtureChecks();

    // Query error and retry state.
    __simulateAdminFailure(true);
    await renderApp("/admin/dashboard");
    await waitFor(
      () => includes("Couldn't load admin dashboard"),
      "admin dashboard error state",
    );
    ok(
      includes("Unable to load admin demo data. Please try again.") &&
        Boolean(findButton("Try again")),
      "admin query error and retry button render",
    );
    __simulateAdminFailure(false);
    ok(await clickAndSettle(findButton("Try again"), 100), "retry admin dashboard");
    await waitFor(
      () => statValue("admin-customers") === "8",
      "admin dashboard loads after retry",
    );
    ok(true, "admin dashboard route loads after retry");

    ok(
      statValue("admin-customers") === "8" &&
        statValue("admin-accounts") === "10" &&
        statValue("admin-transactions") === "1,284" &&
        statValue("admin-fraud") === "2",
      "admin dashboard shows all required mock statistics",
    );
    ok(
      includes("System activity") &&
        Boolean(query('[role="img"][aria-label*="fictional system transactions"]')),
      "admin dashboard includes the system activity visualization",
    );
    ok(
      ["/admin/dashboard", "/admin/users", "/admin/employees", "/admin/roles", "/admin/audit-logs", "/admin/system-monitoring"].every(
        (path) =>
          Boolean(
            doc.querySelector(`nav[aria-label="Admin navigation"] a[href="${path}"]`),
          ),
      ),
      "admin navigation includes all six required routes",
    );

    await renderApp("/admin");
    await waitFor(
      () =>
        win.location.pathname === "/admin/dashboard" &&
        statValue("admin-customers") === "8",
      "admin index redirect",
    );
    ok(true, "/admin redirects to /admin/dashboard");

    // Customer search, status, segment, and combined empty filters.
    await renderApp("/admin/users");
    await waitFor(() => includes("8 of 8 customers"), "admin customer directory");
    ok(
      userIds().length === 8 && includes("Nimesh Perera") && includes("Active") && includes("Inactive"),
      "customer directory lists fictional users and active/inactive statuses",
    );
    setInputValue(
      'input[aria-label="Search customers"]',
      "Nimesh",
      "admin customer search",
    );
    await waitFor(() => includes("1 of 8 customers"), "customer search result");
    ok(
      userIds().length === 1 && userIds()[0] === "cust-1001",
      "customer search narrows the directory",
    );
    await clickAndSettle(findButton("Clear filters"));
    await waitFor(() => includes("8 of 8 customers"), "cleared customer search");
    setSelectValue(
      'select[aria-label="Filter customers by status"]',
      "active",
      "admin customer status filter",
    );
    await waitFor(() => includes("5 of 8 customers"), "active customer filter");
    ok(userIds().length === 5, "customer status filter shows active users");
    setSelectValue(
      'select[aria-label="Filter customers by segment"]',
      "business",
      "admin customer segment filter",
    );
    await waitFor(() => includes("1 of 8 customers"), "active business customer filter");
    ok(
      userIds().length === 1 && userIds()[0] === "cust-1004",
      "combined customer status and segment filters work",
    );
    setSelectValue(
      'select[aria-label="Filter customers by segment"]',
      "premium",
      "admin customer segment filter",
    );
    setSelectValue(
      'select[aria-label="Filter customers by status"]',
      "inactive",
      "admin customer status filter",
    );
    await waitFor(() => includes("No customers match"), "customer empty filter state");
    ok(true, "combined customer filters produce an empty state");
    await clickAndSettle(findButton("Clear filters"));
    await waitFor(() => includes("8 of 8 customers"), "restored customer directory");

    // Employee role and status filters.
    await renderApp("/admin/employees");
    await waitFor(() => includes("5 of 5 employees"), "admin employee directory");
    setSelectValue(
      'select[aria-label="Filter employees by role"]',
      "operations",
      "admin employee role filter",
    );
    await waitFor(() => includes("2 of 5 employees"), "operations employee filter");
    ok(
      userIds().length === 2 && userIds().includes("emp-001") && userIds().includes("emp-005"),
      "employee role filter shows matching employees",
    );
    setSelectValue(
      'select[aria-label="Filter employees by status"]',
      "inactive",
      "admin employee status filter",
    );
    await waitFor(() => includes("No employees match"), "employee empty filter state");
    ok(true, "combined employee filters produce an empty state");
    await clickAndSettle(findButton("Clear filters"));
    await waitFor(() => includes("5 of 5 employees"), "restored employee directory");
    setInputValue(
      'input[aria-label="Search employees"]',
      "Ravi",
      "admin employee search",
    );
    await waitFor(() => includes("1 of 5 employees"), "employee search result");
    ok(
      userIds().length === 1 && userIds()[0] === "emp-004",
      "employee search narrows the directory",
    );

    // Audit search and both filters before simulated mutations add events.
    await renderApp("/admin/audit-logs");
    await waitFor(() => includes("10 of 10 events"), "admin audit logs");
    ok(
      includes("Activity") && includes("User") && includes("Timestamp") && includes("Action type") &&
        includes("Super admin signed in"),
      "audit table shows activity, user, timestamp, and action type",
    );
    setInputValue(
      'input[aria-label="Search audit logs"]',
      "Database latency",
      "audit search",
    );
    await waitFor(() => includes("1 of 10 events"), "audit search result");
    ok(includes("Database latency degraded"), "audit search matches activity details");
    await clickAndSettle(findButton("Clear filters"));
    await waitFor(() => includes("10 of 10 events"), "cleared audit search");
    setSelectValue(
      'select[aria-label="Filter audit logs by action type"]',
      "system",
      "audit action filter",
    );
    await waitFor(() => includes("2 of 10 events"), "audit action filter");
    ok(
      queryAll("tbody [data-audit-id]").length === 2 &&
        includes("Audit pipeline unavailable"),
      "audit action type filter shows system events",
    );
    setSelectValue(
      'select[aria-label="Filter audit logs by severity"]',
      "error",
      "audit severity filter",
    );
    await waitFor(() => includes("1 of 10 events"), "audit severity filter");
    ok(
      queryAll("tbody [data-audit-id]").length === 1 &&
        includes("Audit pipeline unavailable"),
      "combined audit filters show the matching error event",
    );
    await clickAndSettle(findButton("Clear filters"));
    await waitFor(() => includes("10 of 10 events"), "restored audit logs");

    // Mock monitoring cards, API visualization, and recent events.
    await renderApp("/admin/system-monitoring");
    await waitFor(() => includes("Recent system events"), "admin monitoring route");
    ok(
      queryAll("[data-service-id]").length === 5 &&
        Boolean(serviceCard("customer-db")?.getAttribute("data-service-status") === "degraded") &&
        Boolean(serviceCard("audit-pipeline")?.getAttribute("data-service-status") === "offline"),
      "monitoring shows mock operational, degraded, and offline service cards",
    );
    ok(
      includes("API activity") &&
        Boolean(query('[role="img"][aria-label*="fictional API requests"]')) &&
        includes("Customer database latency") &&
        includes("Audit pipeline is offline"),
      "monitoring includes API activity visualization and recent system events",
    );

    // Customer details and simulated active/inactive status action.
    await renderApp("/admin/users/cust-1001");
    await waitFor(
      () => includes("User details") && includes("Nimesh Perera"),
      "admin customer details route",
    );
    ok(
      includes("nimesh.perera@nexusbank.demo") &&
        includes("personal") &&
        includes("Deactivate user") &&
        !includes("Role management"),
      "customer details show profile information and status action",
    );
    ok(
      await clickAndSettle(findButton("Deactivate user"), 100),
      "deactivate customer by mock action",
    );
    await waitFor(
      () => includes("Nimesh Perera is inactive by mock action."),
      "customer inactive update",
    );
    ok(
      Boolean(findButton("Activate user")) && includes("does not disable a real user"),
      "mock status action updates the user and preserves the simulation warning",
    );

    // Employee role assignment and status action.
    await renderApp("/admin/employees/emp-001");
    await waitFor(
      () => includes("Role management") && includes("Ayesha Silva"),
      "admin employee details route",
    );
    setSelectValue("#employee-role", "auditor", "employee role assignment");
    ok(
      await clickAndSettle(findButton("Save mock role"), 100),
      "assign employee role by mock action",
    );
    await waitFor(
      () => includes("Ayesha Silva now has the Auditor role by mock action."),
      "employee role update",
    );
    ok(
      includes("Auditor") && includes("audit:read"),
      "employee role assignment updates role and permissions",
    );
    ok(
      await clickAndSettle(findButton("Deactivate user"), 100),
      "deactivate employee by mock action",
    );
    await waitFor(
      () => includes("Ayesha Silva is inactive by mock action."),
      "employee inactive update",
    );
    ok(Boolean(findButton("Activate user")), "employee status action updates controls");

    // Role permission editor and read-only system role.
    await renderApp("/admin/roles");
    await waitFor(() => queryAll("[data-role-id]").length === 5, "admin roles route");
    ok(
      roleCard("super_admin") !== null &&
        !findButtonWithin(roleCard("super_admin"), "Edit permissions") &&
        Boolean(findButtonWithin(roleCard("operations"), "Edit permissions")),
      "role page distinguishes read-only system and editable roles",
    );
    ok(
      await clickAndSettle(
        findButtonWithin(roleCard("operations"), "Edit permissions"),
      ),
      "open role permission editor",
    );
    await waitFor(
      () => Boolean(query('[id="role-permission-operations-fraud:review"]')),
      "role permission editor",
    );
    ok(
      await clickAndSettle(
        query('[id="role-permission-operations-fraud:review"]'),
      ),
      "toggle mock role permission",
    );
    ok(
      await clickAndSettle(
        findButtonWithin(roleCard("operations"), "Save mock permissions"),
        100,
      ),
      "save mock role permissions",
    );
    await waitFor(
      () => includes("Operations permissions updated by mock action."),
      "role permission update",
    );
    await waitFor(
      () => !roleCard("operations")?.textContent?.includes("fraud:review"),
      "updated role permissions",
    );
    ok(true, "role permission editor updates only the fictional role");

    await renderApp("/admin/users/cust-missing");
    await waitFor(() => includes("User not found"), "unknown admin user");
    ok(true, "unknown admin user ID renders a not-found state");

    // Responsive admin drawer and mobile directory controls.
    Object.defineProperty(win, "innerWidth", { configurable: true, value: 375 });
    await renderApp("/admin/dashboard");
    await waitFor(() => statValue("admin-customers") === "8", "mobile admin dashboard");
    ok(
      await clickAndSettle(
        query('button[aria-label="Open admin navigation"]'),
        100,
      ),
      "open mobile admin navigation",
    );
    await waitFor(() => Boolean(query('[role="dialog"]')), "mobile admin drawer");
    ok(
      ["/admin/dashboard", "/admin/users", "/admin/employees", "/admin/roles", "/admin/audit-logs", "/admin/system-monitoring"].every(
        (path) =>
          Boolean(
            doc.querySelector(`[role="dialog"] a[href="${path}"]`),
          ),
      ),
      "mobile admin drawer lists all required routes",
    );
    await clickAndSettle(
      query('button[aria-label="Close admin navigation"]'),
      100,
    );

    await renderApp("/admin/users");
    await waitFor(() => includes("8 of 8 customers"), "mobile admin customer directory");
    ok(
      Boolean(query('input[aria-label="Search customers"]')) &&
        Boolean(query('select[aria-label="Filter customers by status"]')) &&
        Boolean(query('select[aria-label="Filter customers by segment"]')) &&
        queryAll("ul [data-user-id]").length === 8,
      "mobile customer search, filters, and card layout remain available",
    );
    await renderApp("/admin/system-monitoring");
    await waitFor(() => includes("Recent system events"), "mobile admin monitoring");
    ok(
      queryAll("[data-service-id]").length === 5 &&
        Boolean(query('[role="img"][aria-label*="fictional API requests"]')),
      "mobile monitoring retains service cards and API visualization",
    );

    const passed = results.filter((result) => result.passed).length;
    console.log("\nSuper admin portal smoke tests\n");
    for (const result of results) {
      console.log(
        `  ${result.passed ? "✓" : "✗"} ${result.name}${
          result.passed ? "" : ` — ${result.error}`
        }`,
      );
    }
    console.log(`\n${passed}/${results.length} passed`);
    if (passed !== results.length) process.exitCode = 1;
  } catch (error) {
    console.error("Admin smoke crashed:", error);
    const passed = results.filter((result) => result.passed).length;
    console.log(`\n${passed}/${results.length} passed before crash`);
    process.exitCode = 1;
  } finally {
    __simulateAdminFailure(false);
    await act(async () => {
      root?.unmount();
    });
    await sleep(100);
    process.exit(process.exitCode ?? 0);
  }
}

await main();
