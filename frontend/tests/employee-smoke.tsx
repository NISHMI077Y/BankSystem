import "../tests/setup-dom.ts";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "@/App";
import {
  MOCK_CUSTOMER_VERIFICATIONS,
  MOCK_EMPLOYEE_CUSTOMERS,
} from "@/mocks/employee.mock";
import {
  __simulateEmployeeFailure,
  calculateEmployeeStats,
} from "@/services/employee.service";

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
function findButtonByLabel(label: string): HTMLButtonElement | null {
  return query<HTMLButtonElement>(`button[aria-label="${label}"]`);
}
function findLink(text: string): HTMLAnchorElement | null {
  return (
    (queryAll("a").find((anchor) => anchor.textContent?.trim() === text) as
      | HTMLAnchorElement
      | undefined) ?? null
  );
}
function statValue(stat: string): string | null {
  return (
    query(`[data-stat="${stat}"] [data-stat-value]`)?.textContent?.trim() ??
    null
  );
}
function verificationCard(customerName: string): HTMLElement | null {
  return (
    queryAll("[data-verification-id]").find((card) =>
      card.textContent?.includes(customerName),
    ) ?? null
  );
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

function runCalculationChecks(): void {
  const stats = calculateEmployeeStats(
    MOCK_EMPLOYEE_CUSTOMERS,
    MOCK_CUSTOMER_VERIFICATIONS,
  );
  ok(
    stats.totalCustomers === 8 &&
      stats.verifiedCustomers === 4 &&
      stats.pendingVerifications === 3 &&
      stats.highRiskCustomers === 2,
    "employee statistics are derived from fictional stores",
  );
  ok(
    MOCK_EMPLOYEE_CUSTOMERS.every((customer) =>
      customer.email.endsWith("@nexusbank.demo"),
    ),
    "customer fixtures are fictional demo identities",
  );
}

async function main(): Promise<void> {
  try {
    runCalculationChecks();

    // Customer query error and retry state.
    __simulateEmployeeFailure(true);
    await renderApp("/employee/customers");
    await waitFor(
      () => includes("Couldn't load customers"),
      "employee customer error state",
    );
    ok(
      includes("Unable to load employee portal data. Please try again.") &&
        Boolean(findButton("Try again")),
      "employee query error and retry button render",
    );
    __simulateEmployeeFailure(false);
    ok(await clickAndSettle(findButton("Try again"), 100), "retry employee customers");
    await waitFor(
      () => includes("Customers") && includes("Nimesh Perera"),
      "employee customers load after retry",
    );
    ok(true, "employee customer route loads after retry");

    // Search and both filters, including an empty combined-filter result.
    setInputValue(
      'input[aria-label="Search customers"]',
      "Nimesh",
      "customer search",
    );
    await waitFor(() => includes("1 of 8 customers"), "customer search result");
    ok(
      includes("Nimesh Perera") && !includes("Shenali Perera"),
      "customer search matches name and narrows results",
    );
    ok(await clickAndSettle(findButton("Clear filters")), "clear customer search");
    await waitFor(() => includes("8 of 8 customers"), "cleared customer search");

    setSelectValue(
      'select[aria-label="Filter customers by status"]',
      "pending",
      "customer status filter",
    );
    await waitFor(() => includes("2 of 8 customers"), "pending customer filter");
    ok(
      includes("Dilani Silva") && includes("Kasun Rathnayake") &&
        !includes("Nimesh Perera"),
      "customer status filter shows pending customers",
    );
    setSelectValue(
      'select[aria-label="Filter customers by segment"]',
      "business",
      "customer segment filter",
    );
    await waitFor(
      () => includes("No customers match") && includes("0 of 8 customers"),
      "combined filters empty state",
    );
    ok(true, "combined customer filters produce an empty state");
    ok(await clickAndSettle(findButton("Clear filters")), "clear combined filters");
    await waitFor(() => includes("8 of 8 customers"), "restored customer list");
    setSelectValue(
      'select[aria-label="Filter customers by segment"]',
      "business",
      "customer segment filter",
    );
    await waitFor(() => includes("2 of 8 customers"), "business customer filter");
    ok(
      includes("Tharindu Jayasinghe") && includes("Ruwan Bandara"),
      "customer segment filter shows business customers",
    );
    await clickAndSettle(findButton("Clear filters"));

    // Customer profile and unknown-ID state.
    ok(
      await clickAndSettle(findLink("Nimesh Perera"), 500),
      "open customer profile",
    );
    await waitFor(
      () =>
        win.location.pathname === "/employee/customers/cust-1001" &&
        includes("Customer profile details"),
      "customer profile route",
    );
    ok(
      includes("nimesh.perera@nexusbank.demo") &&
        includes("+94 77 555 0101") &&
        includes("LKR 1,250,000.00") &&
        includes("Approved") &&
        includes("Low risk"),
      "customer profile shows contact, LKR balance, verification, and risk details",
    );
    await renderApp("/employee/customers/cust-missing");
    await waitFor(() => includes("Customer not found"), "unknown customer state");
    ok(true, "unknown customer ID renders a not-found state");

    // Employee overview, derived statistics, and role-aware navigation.
    await renderApp("/employee/dashboard");
    await waitFor(
      () => includes("Employee overview") && statValue("total") === "8",
      "employee overview",
    );
    ok(
      statValue("total") === "8" &&
        statValue("verified") === "4" &&
        statValue("pending") === "3" &&
        statValue("high-risk") === "2",
      "employee overview shows derived customer statistics",
    );
    ok(
      includes("Operational activity summary") &&
        includes("Identity verification approved") &&
        includes("High-risk customer review"),
      "employee overview shows operational activity summary",
    );
    ok(
      Boolean(
        doc.querySelector(
          'nav[aria-label="Employee navigation"] a[href="/employee/verifications"]',
        ),
      ),
      "operations role sees verification navigation",
    );
    setSelectValue(
      "#employee-role-preview",
      "relationship_manager",
      "employee role preview",
    );
    await waitFor(
      () =>
        !doc.querySelector(
          'nav[aria-label="Employee navigation"] a[href="/employee/verifications"]',
        ),
      "relationship manager navigation filters verifications",
    );
    ok(
      Boolean(
        doc.querySelector(
          'nav[aria-label="Employee navigation"] a[href="/employee/customers"]',
        ),
      ) && includes("Backend authorization is required"),
      "role-aware nav keeps allowed links and shows authorization notice",
    );
    setSelectValue("#employee-role-preview", "operations", "employee role preview");
    await waitFor(
      () =>
        Boolean(
          doc.querySelector(
            'nav[aria-label="Employee navigation"] a[href="/employee/verifications"]',
          ),
        ),
      "operations navigation restored",
    );
    ok(true, "role preview restores operations navigation");

    await renderApp("/employee");
    await waitFor(
      () =>
        win.location.pathname === "/employee/dashboard" &&
        includes("Employee overview"),
      "employee index redirect",
    );
    ok(true, "/employee redirects to /employee/dashboard");

    // Verification queue filtering and mock actions.
    await renderApp("/employee/verifications");
    await waitFor(
      () => includes("Verification queue") && includes("Dilani Silva"),
      "verification queue route",
    );
    ok(
      includes("Pending") && includes("In review") &&
        includes("Approved") && includes("Rejected") &&
        queryAll("[data-verification-id] button").length === 6,
      "verification queue shows statuses and actions for three open requests",
    );
    setSelectValue(
      "#verification-status-filter",
      "approved",
      "verification status filter",
    );
    await waitFor(() => includes("2 of 6 requests"), "approved verification filter");
    ok(
      includes("Nimesh Perera") && includes("Shenali Perera") &&
        !includes("Dilani Silva"),
      "verification status filter shows approved requests",
    );
    setSelectValue("#verification-status-filter", "all", "verification status filter");
    await waitFor(() => includes("6 of 6 requests"), "all verification requests");

    ok(
      await clickAndSettle(
        findButtonByLabel("Approve Dilani Silva verification"),
      ),
      "approve Dilani verification",
    );
    await waitFor(
      () =>
        includes("Verification approved for Dilani Silva") &&
        verificationCard("Dilani Silva")?.textContent?.includes("Approved") === true,
      "approved verification update",
    );
    ok(
      !findButtonByLabel("Approve Dilani Silva verification"),
      "approved request no longer offers review actions",
    );

    ok(
      await clickAndSettle(
        findButtonByLabel("Reject Kasun Rathnayake verification"),
      ),
      "reject Kasun verification",
    );
    await waitFor(
      () =>
        includes("Verification rejected for Kasun Rathnayake") &&
        verificationCard("Kasun Rathnayake")?.textContent?.includes("Rejected") === true,
      "rejected verification update",
    );
    ok(
      !findButtonByLabel("Reject Kasun Rathnayake verification"),
      "rejected request no longer offers review actions",
    );

    setSelectValue(
      "#verification-status-filter",
      "open",
      "verification status filter",
    );
    await waitFor(() => includes("1 of 6 requests"), "open verification filter");
    ok(
      queryAll("[data-verification-id]").length === 1 &&
        verificationCard("Tharindu Jayasinghe") !== null &&
        verificationCard("Dilani Silva") === null &&
        verificationCard("Kasun Rathnayake") === null,
      "open filter contains only the remaining pending review",
    );

    // Mock actions update derived dashboard statistics and activity.
    await renderApp("/employee/dashboard");
    await waitFor(
      () => statValue("verified") === "5" && statValue("pending") === "1",
      "updated employee statistics",
    );
    ok(
      statValue("verified") === "5" && statValue("pending") === "1",
      "review actions update customer statistics",
    );
    ok(
      includes("Dilani Silva · Identity document") &&
        includes("Kasun Rathnayake · Income declaration"),
      "review actions appear in operational activity",
    );

    // Mobile employee navigation and responsive page controls.
    Object.defineProperty(win, "innerWidth", {
      configurable: true,
      value: 375,
    });
    await renderApp("/employee/dashboard");
    await waitFor(() => includes("Employee overview"), "mobile employee overview");
    ok(
      await clickAndSettle(
        findButtonByLabel("Open employee navigation"),
        100,
      ),
      "open mobile employee navigation",
    );
    await waitFor(
      () => Boolean(query('[role="dialog"]')),
      "mobile employee drawer",
    );
    ok(
      Boolean(
        doc.querySelector(
          '[role="dialog"] a[href="/employee/customers"]',
        ) &&
          doc.querySelector('[role="dialog"] a[href="/employee/verifications"]'),
      ),
      "mobile employee drawer lists portal routes",
    );
    await clickAndSettle(findButtonByLabel("Close employee navigation"), 100);

    await renderApp("/employee/customers");
    await waitFor(() => includes("Customers") && includes("Nimesh Perera"), "mobile customers");
    ok(
      Boolean(query('input[aria-label="Search customers"]')) &&
        Boolean(query('select[aria-label="Filter customers by status"]')) &&
        Boolean(query('select[aria-label="Filter customers by segment"]')),
      "mobile customer search and filters remain available",
    );
    await renderApp("/employee/verifications");
    await waitFor(() => includes("Verification queue"), "mobile verification queue");
    ok(
      Boolean(findButtonByLabel("Approve Tharindu Jayasinghe verification")) &&
        Boolean(findButtonByLabel("Reject Tharindu Jayasinghe verification")),
      "mobile verification actions remain available",
    );

    const passed = results.filter((result) => result.passed).length;
    console.log("\nEmployee portal smoke tests\n");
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
    console.error("Employee smoke crashed:", error);
    const passed = results.filter((result) => result.passed).length;
    console.log(`\n${passed}/${results.length} passed before crash`);
    process.exitCode = 1;
  } finally {
    __simulateEmployeeFailure(false);
    await act(async () => {
      root?.unmount();
    });
    await sleep(100);
    process.exit(process.exitCode ?? 0);
  }
}

await main();
