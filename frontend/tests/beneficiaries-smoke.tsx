import "../tests/setup-dom.ts";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "@/App";

// Globals installed by setup-dom.ts (runs before React loads).
const win = (globalThis as unknown as { window: Window }).window;
const doc = (globalThis as unknown as { document: Document }).document;

Object.defineProperty(win, "innerWidth", { configurable: true, value: 1280 });
Object.defineProperty(win, "innerHeight", { configurable: true, value: 800 });
Object.defineProperty(win, "matchMedia", {
  configurable: true,
  writable: true,
  value: (query: string): MediaQueryList => {
    const match = /min-width:\s*(\d+(?:\.\d+)?)px/.exec(query);
    const min = match ? Number(match[1]) : 0;
    return {
      matches: win.innerWidth >= min,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    } as MediaQueryList;
  },
});
win.scrollTo = () => {};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(
  predicate: () => boolean,
  message: string,
  timeoutMs = 3000,
) {
  const start = performance.now();
  while (!predicate()) {
    if (performance.now() - start > timeoutMs) {
      throw new Error(`waitFor failed: ${message}`);
    }
    await sleep(25);
  }
}

function query(selector: string): HTMLElement | null {
  return doc.querySelector(selector) as HTMLElement | null;
}

function queryAll(selector: string): HTMLElement[] {
  return Array.from(doc.querySelectorAll(selector)) as HTMLElement[];
}

function findButton(text: string): HTMLButtonElement | null {
  return queryAll("button").find(
    (button) => button.textContent?.trim() === text,
  ) as HTMLButtonElement | null;
}

function findLink(text: string): HTMLAnchorElement | null {
  return queryAll("a").find(
    (anchor) => (anchor.textContent ?? "").trim() === text,
  ) as HTMLAnchorElement | null;
}

function includes(text: string): boolean {
  return doc.body.textContent?.includes(text) ?? false;
}

function beneficiaryLinks(): HTMLElement[] {
  return queryAll('a[href^="/beneficiaries/ben-"]');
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

function setInputValue(selector: string, value: string, label: string) {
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

function setSelectValue(selector: string, value: string, label: string) {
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

const results: Array<{ name: string; passed: boolean; error?: string }> = [];
function ok(passed: boolean, name: string, error?: unknown) {
  results.push({
    name,
    passed,
    error: passed ? undefined : String(error ?? ""),
  });
}

let root: Root | null = null;

async function renderApp(initialPath: string) {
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

async function main() {
  try {
    // --------------------------------------------------- navigation + list
    await renderApp("/dashboard");
    await waitFor(
      () => !!doc.querySelector('nav[aria-label="Primary"] a[href="/beneficiaries"]'),
      "sidebar shows the Beneficiaries link",
    );
    ok(true, "sidebar shows the Beneficiaries link");

    ok(
      await clickAndSettle(
        doc.querySelector(
          'nav[aria-label="Primary"] a[href="/beneficiaries"]',
        ) as HTMLElement,
        400,
      ),
      "sidebar Beneficiaries link is clickable",
    );
    await waitFor(
      () =>
        win.location.pathname === "/beneficiaries" &&
        includes("Beneficiaries") &&
        includes("Simulated"),
      "sidebar link opens the beneficiaries module",
    );
    ok(true, "sidebar link opens the beneficiaries module");

    // Mobile drawer (responsive nav)
    const menuButton = query<HTMLButtonElement>(
      'button[aria-label="Open navigation menu"]',
    );
    ok(!!menuButton, "mobile nav toggle present");
    await clickAndSettle(menuButton, 200);
    await waitFor(
      () => !!doc.querySelector('[role="dialog"]'),
      "mobile navigation drawer opens",
    );
    ok(
      !!doc.querySelector('[role="dialog"] a[href="/beneficiaries"]'),
      "mobile drawer contains the beneficiaries link (responsive)",
    );
    await clickAndSettle(
      query<HTMLButtonElement>('button[aria-label="Close navigation menu"]'),
      200,
    );

    // Seeded list
    await waitFor(
      () => beneficiaryLinks().length === 4,
      "four seeded beneficiaries listed",
    );
    ok(true, "four seeded beneficiaries listed");
    ok(
      includes("Amal Perera") &&
        includes("Sanduni Silva") &&
        includes("Ceylon Coffee Co.") &&
        includes("Ruwan Jayasuriya"),
      "list shows every seeded payee by name",
    );
    ok(
      includes("Verified") && includes("Pending"),
      "list shows verification badges",
    );
    ok(
      includes("Internal") && includes("External"),
      "list shows scope badges",
    );

    // ------------------------------------------------------------- search
    setInputValue(
      'input[aria-label="Search beneficiaries"]',
      "coffee",
      "search",
    );
    await waitFor(
      () =>
        beneficiaryLinks().length === 1 && includes("Ceylon Coffee Co."),
      "search narrows the list to one payee",
    );
    ok(true, "search by name filters the list");
    ok(includes("1 of 4 beneficiaries"), "filtered count is displayed");

    setInputValue(
      'input[aria-label="Search beneficiaries"]',
      "zzzz-no-match",
      "search",
    );
    await waitFor(
      () => includes("No beneficiaries match"),
      "no-match search shows empty state",
    );
    ok(true, "no-match search shows the empty state");

    ok(
      await clickAndSettle(findButton("Clear filters"), 200),
      "clear filters button is clickable",
    );
    await waitFor(
      () => beneficiaryLinks().length === 4,
      "clear filters restores the list",
    );
    ok(true, "clear filters restores the full list");

    // ------------------------------------------------------------ filters
    ok(
      await clickAndSettle(findButton("External"), 150),
      "scope filter: External clickable",
    );
    await waitFor(
      () =>
        beneficiaryLinks().length === 2 &&
        includes("Ceylon Coffee Co.") &&
        !includes("Amal Perera"),
      "external scope filter shows only external payees",
    );
    ok(true, "scope filter narrows to external payees");

    await clickAndSettle(findButton("Internal"), 150);
    await waitFor(
      () =>
        beneficiaryLinks().length === 2 && includes("Amal Perera"),
      "internal scope filter shows only internal payees",
    );
    ok(true, "scope filter narrows to internal payees");

    await clickAndSettle(findButton("All"), 150);
    await waitFor(
      () => beneficiaryLinks().length === 4,
      "scope filter reset shows all",
    );
    ok(true, "scope filter resets to all");

    setSelectValue(
      'select[aria-label="Filter by verification status"]',
      "pending",
      "status",
    );
    await waitFor(
      () =>
        beneficiaryLinks().length === 1 && includes("Ruwan Jayasuriya"),
      "pending status filter shows only unverified payees",
    );
    ok(true, "status filter narrows to pending payees");

    setSelectValue(
      'select[aria-label="Filter by verification status"]',
      "all",
      "status",
    );
    await waitFor(
      () => beneficiaryLinks().length === 4,
      "status filter reset shows all",
    );
    ok(true, "status filter resets to all");

    // ---------------------------------------------------------- create
    ok(
      await clickAndSettle(findLink("Add beneficiary"), 400),
      "add beneficiary link is clickable",
    );
    await waitFor(
      () =>
        win.location.pathname === "/beneficiaries/new" &&
        includes("Beneficiary details"),
      "add form renders",
    );
    ok(true, "add beneficiary form renders");

    // Empty submit → both errors
    await clickAndSettle(findButton("Add beneficiary"), 200);
    await waitFor(
      () =>
        includes("Enter the beneficiary name") &&
        includes("Account number must be 6–12 digits"),
      "empty submit shows name and account errors",
    );
    ok(true, "empty submit shows name and account errors");

    // Valid name, invalid account pattern
    setInputValue("#beneficiary-name", "Nimal Fernando", "name");
    setInputValue("#beneficiary-account", "12345", "account");
    await clickAndSettle(findButton("Add beneficiary"), 200);
    await waitFor(
      () =>
        includes("Account number must be 6–12 digits") &&
        !includes("Enter the beneficiary name"),
      "5-digit account rejected while name is valid",
    );
    ok(true, "rejects an account number shorter than 6 digits");

    // Valid create: external + bank
    setInputValue("#beneficiary-account", "7788990011", "account");
    await clickAndSettle(findButton("External"), 100);
    setSelectValue(
      'select[aria-label="Select bank"]',
      "Sampath Bank",
      "bank",
    );
    await clickAndSettle(findButton("Add beneficiary"), 500);
    await waitFor(
      () =>
        /^\/beneficiaries\/ben-\d+$/.test(win.location.pathname) &&
        win.location.pathname !== "/beneficiaries/new",
      `create navigates to the new payee (${win.location.pathname})`,
    );
    ok(true, "valid create navigates to the beneficiary details");

    const createdId = win.location.pathname.split("/").pop() ?? "";
    await waitFor(
      () =>
        includes("Nimal Fernando") &&
        includes("•••• 0011") &&
        includes("Sampath Bank"),
      "details show the created payee",
    );
    ok(true, "details show the created payee");
    ok(includes("Pending"), "new payee starts pending verification");
    ok(includes("Saved on"), "details show the saved-on date");
    ok(includes("Simulated"), "details are labeled simulated");

    // List grew to 5
    await clickAndSettle(findLink("Beneficiaries"), 400);
    await waitFor(
      () =>
        win.location.pathname === "/beneficiaries" &&
        beneficiaryLinks().length === 5,
      "list shows the new payee (5 total)",
    );
    ok(true, "list shows the new payee after create");

    // ------------------------------------------------------------- edit
    await clickAndSettle(
      doc.querySelector(`a[href="/beneficiaries/${createdId}"]`),
      400,
    );
    await waitFor(
      () => includes("Nimal Fernando") && includes("Saved on"),
      "details page opens for the created payee",
    );
    ok(true, "details page opens for the created payee");

    ok(
      await clickAndSettle(findButton("Edit"), 200),
      "edit button is clickable",
    );
    await waitFor(
      () => includes("Edit beneficiary"),
      "edit form opens",
    );
    const nameInput = query<HTMLInputElement>("#beneficiary-name");
    ok(
      nameInput?.value === "Nimal Fernando",
      "edit form is pre-filled with the current name",
    );
    const roInput = query<HTMLInputElement>("#beneficiary-account-ro");
    ok(
      roInput?.value === "•••• 0011" && roInput.disabled === true,
      "edit form shows the account number read-only",
    );

    setInputValue("#beneficiary-name", "Nimal R. Fernando", "name");
    const saveBtn = findButton("Save changes");
    await clickAndSettle(saveBtn, 800);
    await waitFor(
      () =>
        includes("Nimal R. Fernando") && !includes("Edit beneficiary"),
      `saving returns to view mode (saveBtn=${!!saveBtn}, alert=${JSON.stringify(query('[role="alert"]')?.textContent ?? null)}, nameVal=${query<HTMLInputElement>("#beneficiary-name")?.value ?? "n/a"}, stillEdit=${includes("Edit beneficiary")})`,
    );
    ok(true, "edit saves and returns to details view");

    // ------------------------------------------------------------ delete
    ok(
      await clickAndSettle(findButton("Delete"), 200),
      "delete button opens the confirmation dialog",
    );
    await waitFor(
      () =>
        !!doc.querySelector('[role="dialog"]') &&
        includes("Delete Nimal R. Fernando?"),
      "delete confirmation dialog appears",
    );
    ok(true, "delete confirmation dialog appears");
    ok(
      includes("no real bank instruction"),
      "dialog explains the action is simulated",
    );

    // Cancel keeps the payee
    await clickAndSettle(findButton("Cancel"), 300);
    await waitFor(
      () => !doc.querySelector('[role="dialog"]'),
      "cancel closes the dialog",
    );
    ok(
      win.location.pathname === `/beneficiaries/${createdId}` &&
        includes("Nimal R. Fernando"),
      "cancel keeps the payee and stays on details",
    );
    ok(true, "canceling delete keeps the beneficiary");

    // Confirm removes it
    await clickAndSettle(findButton("Delete"), 200);
    await waitFor(
      () => !!doc.querySelector('[role="dialog"]'),
      "dialog reopens for confirmation",
    );
    ok(
      await clickAndSettle(findButton("Delete beneficiary"), 600),
      "confirm delete button is clickable",
    );
    await waitFor(
      () =>
        win.location.pathname === "/beneficiaries" &&
        beneficiaryLinks().length === 4,
      "confirming delete removes the payee and returns to the list",
    );
    ok(true, "confirmed delete removes the beneficiary");
    ok(
      !includes("Nimal R. Fernando"),
      "deleted payee no longer appears in the list",
    );

    // ------------------------------------------------------ routes + edge
    await renderApp("/dashboard/beneficiaries");
    await waitFor(
      () =>
        win.location.pathname === "/beneficiaries" &&
        beneficiaryLinks().length === 4,
      "/dashboard/beneficiaries redirects to /beneficiaries",
    );
    ok(true, "legacy route redirects to the beneficiaries module");

    await renderApp("/beneficiaries/ben-999");
    await waitFor(
      () => includes("Beneficiary not found"),
      "unknown beneficiary id shows a helpful notice",
    );
    ok(true, "unknown beneficiary id does not crash");

    // ------------------------------------------------------------- summary
    const passed = results.filter((result) => result.passed).length;
    const failed = results.length - passed;
    console.log("\nBeneficiaries smoke tests\n");
    for (const result of results) {
      if (result.passed) {
        console.log(`  ✓ ${result.name}`);
      } else {
        console.log(`  ✗ ${result.name} — ${result.error}`);
      }
    }
    console.log(`\n${passed}/${results.length} passed`);
    if (failed > 0) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error("Beneficiaries smoke suite crashed:", error);
    const passed = results.filter((result) => result.passed).length;
    console.log(`\n${passed}/${results.length} passed before crash`);
    for (const result of results) {
      if (!result.passed) {
        console.log(`  ✗ ${result.name} — ${result.error}`);
      }
    }
    process.exitCode = 1;
  } finally {
    await act(async () => {
      root?.unmount();
    });
    await sleep(100);
    process.exit(process.exitCode ?? 0);
  }
}

await main();
