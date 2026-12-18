import "../tests/setup-dom.ts";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "@/App";
import { __getTransferCount } from "@/services/transfer.service";

// Globals installed by setup-dom.ts (runs before React loads).
const win = (globalThis as unknown as { window: Window }).window;
const doc = (globalThis as unknown as { document: Document }).document;

// Extras beyond setup-dom: viewport matching for the mobile-nav test and a
// download-capturing anchor click (jsdom never navigates on `download`).
Object.defineProperty(win, "innerWidth", { configurable: true, value: 1280 });
Object.defineProperty(win, "innerHeight", { configurable: true, value: 800 });
let viewportWidth = 1280;
Object.defineProperty(win, "matchMedia", {
  configurable: true,
  writable: true,
  value: (query: string): MediaQueryList => {
    const match = /min-width:\s*(\d+(?:\.\d+)?)px/.exec(query);
    const min = match ? Number(match[1]) : 0;
    return {
      matches: viewportWidth >= min,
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

/** Downloads triggered by the receipt buttons, captured for assertions. */
const downloads: string[] = [];
const originalAnchorClick = win.HTMLAnchorElement.prototype.click;
(win.HTMLAnchorElement.prototype as unknown as { click: () => void }).click =
  function patchedAnchorClick(this: HTMLAnchorElement) {
    if (this.hasAttribute("download")) {
      downloads.push(this.getAttribute("download") ?? "");
      return;
    }
    return originalAnchorClick.call(this);
  };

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

function includes(text: string): boolean {
  return doc.body.textContent?.includes(text) ?? false;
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

function fillAmount(value: string) {
  const input = query<HTMLInputElement>('input[name="amount"]');
  if (!input) throw new Error("amount input not found");
  // Prototype setter bypasses React's value tracker so onChange fires.
  const setter = Object.getOwnPropertyDescriptor(
    win.HTMLInputElement.prototype,
    "value",
  )!.set!;
  act(() => {
    setter.call(input, value);
    input.dispatchEvent(new win.Event("input", { bubbles: true }));
  });
}

function selectBeneficiary(value: string) {
  const select = query<HTMLSelectElement>('select[name="beneficiaryId"]');
  if (!select) throw new Error("beneficiary select not found");
  const setter = Object.getOwnPropertyDescriptor(
    win.HTMLSelectElement.prototype,
    "value",
  )!.set!;
  act(() => {
    setter.call(select, value);
    select.dispatchEvent(new win.Event("change", { bubbles: true }));
  });
}

function selectSource(value: string) {
  const select = query<HTMLSelectElement>('select[name="sourceAccountId"]');
  if (!select) throw new Error("source select not found");
  const setter = Object.getOwnPropertyDescriptor(
    win.HTMLSelectElement.prototype,
    "value",
  )!.set!;
  act(() => {
    setter.call(select, value);
    select.dispatchEvent(new win.Event("change", { bubbles: true }));
  });
}

function openMobileNav() {
  const menuButton = doc.querySelector<HTMLButtonElement>(
    'button[aria-label="Open navigation menu"]',
  );
  if (!menuButton) throw new Error("mobile nav toggle not found");
  menuButton.click();
  return menuButton;
}

function closeMobileNav() {
  const closeButton = doc.querySelector<HTMLButtonElement>(
    'button[aria-label="Close navigation menu"]',
  );
  closeButton?.click();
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
  // App owns its BrowserRouter; seed the URL before mounting so it picks it up.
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

// biome-ignore lint/correctness/useTopLevelRegex: test harness
const successPathPattern = /^\/transfers\/success\//;

async function main() {
  try {
    await renderApp("/transfers");
    await waitFor(
      () => includes("Review transfer"),
      "direct /transfers render shows the form",
    );
    ok(true, "direct /transfers render shows the form");

    await renderApp("/dashboard");

    // ---------------------------------------------------------- navigation
    await waitFor(
      () =>
        !!doc.querySelector('nav[aria-label="Primary"] a[href="/transfers"]'),
      "sidebar shows the Transfer Money link",
    );
    ok(true, "sidebar shows the Transfer Money link");

    ok(
      await clickAndSettle(
        doc.querySelector(
          'nav[aria-label="Primary"] a[href="/transfers"]',
        ) as HTMLElement,
        400,
      ),
      "sidebar Transfer Money link is clickable",
    );
    await waitFor(
      () =>
        win.location.pathname === "/transfers" &&
        includes("Transfer Money") &&
        includes("Simulated banking demo"),
      "sidebar link opens the transfer module",
    );
    ok(true, "sidebar link opens the transfer module");

    // Mobile navigation (responsive layout check #1)
    openMobileNav();
    await waitFor(
      () => !!doc.querySelector('[role="dialog"]'),
      "mobile navigation drawer opens",
    );
    ok(
      !!doc.querySelector('[role="dialog"] a[href="/transfers"]'),
      "mobile drawer contains the transfer link (responsive)",
    );
    closeMobileNav();

    // ------------------------------------------------------- form structure
    ok(includes("From account"), "form shows the source account section");
    ok(includes("Beneficiary"), "form shows the beneficiary section");
    ok(
      !!query('label[for="amount"]') &&
        (query('label[for="amount"]')?.textContent ?? "").includes("Amount"),
      "form shows the amount section",
    );
    ok(includes("Transfer type"), "form shows the transfer type section");
    ok(includes("Description"), "form shows the description field");

    const sourceOptions = queryAll('select[name="sourceAccountId"] option');
    ok(
      sourceOptions.length === 3 &&
        sourceOptions.some((option) =>
          (option.textContent ?? "").includes("850,000.00"),
        ) &&
        sourceOptions.some((option) =>
          (option.textContent ?? "").includes("400,000.00"),
        ),
      `source account select lists both mock accounts (${sourceOptions.length} options)`,
    );

    const beneficiaryOptions = queryAll('select[name="beneficiaryId"] option');
    const unverified = beneficiaryOptions.find((option) =>
      (option.textContent ?? "").includes("pending verification"),
    );
    ok(
      beneficiaryOptions.length === 5 &&
        !!unverified &&
        (unverified as HTMLOptionElement).disabled === true,
      "beneficiary select lists mock payees and disables the unverified one",
    );

    ok(
      includes("Fee schedule (fictional)") && includes("LKR 25.00"),
      "fee schedule is displayed on the form",
    );
    ok(
      includes("Demo limit:") &&
        includes("LKR 1,000,000.00") &&
        includes("Simulated banking demo"),
      "transfer limit and simulation-only notice are displayed",
    );
    ok(
      includes("Simulated banking demo") &&
        includes("never touch real accounts"),
      "form is clearly labeled as simulated",
    );

    // Responsive layout check #2: content stacks on mobile, widens at md+
    ok(
      !!query('main [class*="md:grid-cols"]') ||
        !!query('main [class*="lg:grid-cols"]'),
      "layout uses responsive grid classes (stacks on mobile)",
    );

    // Pick the source account so balance-dependent validation can run.
    selectSource("acc-1");

    // ----------------------------------------------------------- validation
    fillAmount("abc");
    await clickAndSettle(findButton("Review transfer"), 150);
    await waitFor(
      () =>
        includes("Enter a valid amount") ||
        query<HTMLInputElement>('input[name="amount"]')?.getAttribute(
          "aria-invalid",
        ) === "true",
      `invalid amount text (aria=${query<HTMLInputElement>('input[name="amount"]')?.getAttribute("aria-invalid")}, main=${(query("main")?.textContent ?? "").slice(0, 120)})`,
    );
    ok(true, "rejects a non-numeric amount");
    ok(
      query<HTMLInputElement>('input[name="amount"]')?.getAttribute(
        "aria-invalid",
      ) === "true",
      "amount input is marked aria-invalid on error",
    );

    fillAmount("10.555");
    await clickAndSettle(findButton("Review transfer"), 150);
    await waitFor(
      () => includes("Enter a valid amount (e.g. 1500"),
      "three decimals rejected by the amount pattern",
    );
    ok(true, "rejects more than two decimal places");

    fillAmount("-5");
    await clickAndSettle(findButton("Review transfer"), 150);
    await waitFor(
      () =>
        (query<HTMLInputElement>('input[name="amount"]')?.getAttribute(
          "aria-invalid",
        ) ?? "") === "true",
      "negative amount keeps aria-invalid",
    );
    ok(true, "rejects a negative amount");

    fillAmount("750");
    selectBeneficiary("");
    await clickAndSettle(findButton("Review transfer"), 150);
    await waitFor(
      () => includes("Select a beneficiary"),
      "missing beneficiary error shown",
    );
    ok(true, "requires a beneficiary");

    selectBeneficiary("ben-1");
    fillAmount("999999");
    await clickAndSettle(findButton("Review transfer"), 150);
    await waitFor(
      () => includes("Insufficient balance"),
      "insufficient balance error shown",
    );
    ok(
      !win.location.pathname.startsWith("/transfers/review"),
      "insufficient balance blocks navigation to review",
    );
    ok(true, "rejects an amount above the mock balance");

    fillAmount("2000000");
    await clickAndSettle(findButton("Review transfer"), 150);
    await waitFor(
      () => includes("Transfers are limited to"),
      "over-limit error shown",
    );
    ok(true, "rejects an amount above the transfer limit");

    // -------------------------------------------------------- review screen
    fillAmount("750");
    await clickAndSettle(findButton("Review transfer"), 400);
    await waitFor(
      () => win.location.pathname === "/transfers/review",
      "valid form navigates to review",
    );
    ok(true, "valid form navigates to the review screen");

    ok(includes("Review Transfer"), "review screen shows its heading");
    ok(includes("Simulated transfer"), "review screen is labeled simulated");
    ok(
      includes("Primary Savings Account") && includes("•••• 4821"),
      "review shows the source account",
    );
    ok(
      includes("Amal Perera") && includes("•••• 9034"),
      "review shows the destination account and beneficiary",
    );
    ok(includes("750.00"), "review shows the transfer amount");
    ok(includes("25.00"), "review shows the fictional fee");
    ok(includes("775.00"), "review shows the total debit amount");
    ok(includes("Standard"), "review shows the selected transfer type");
    ok(includes("Description"), "review handles an empty description");
    ok(
      !!findButton("Confirm & transfer") && !!findButton("Cancel"),
      "review offers confirm and cancel actions",
    );

    // Cancel returns to the form without executing anything
    ok(
      await clickAndSettle(findButton("Cancel"), 400),
      "cancel button is clickable",
    );
    await waitFor(
      () => win.location.pathname === "/transfers",
      "cancel returns to the transfer form",
    );
    ok(true, "cancel returns to the transfer form without executing");

    // ------------------------------------------- confirm + duplicate guard
    // The form remounted after cancel: re-pick the fields (defaults are empty).
    selectSource("acc-1");
    selectBeneficiary("ben-1");
    fillAmount("750");
    await clickAndSettle(findButton("Review transfer"), 400);
    await waitFor(
      () => win.location.pathname === "/transfers/review",
      "second trip reaches review",
    );

    const confirmButton = findButton("Confirm & transfer");
    ok(!!confirmButton, "confirm button present before submission");
    await clickAndSettle(confirmButton, 50);

    // Within the simulated latency the button must be disabled (isPending)
    const confirming = findButton("Transferring…");
    ok(
      !!confirming && confirming.disabled === true,
      "confirm button is disabled while the transfer is processing",
    );

    // Attempt a second submission while the first is in flight
    await clickAndSettle(confirmButton, 50);

    await waitFor(
      () => successPathPattern.test(win.location.pathname),
      "confirmation navigates to the success screen",
    );
    const transferId = win.location.pathname.split("/").pop() ?? "";
    ok(
      /^NXB-\d{8}-\d{4}$/.test(transferId),
      `success route uses a transaction reference (${transferId})`,
    );
    ok(
      __getTransferCount() === 1,
      `duplicate submission prevented (service executed ${__getTransferCount()} transfer(s))`,
    );

    // ------------------------------------------------------ success screen
    await waitFor(
      () => includes("Transfer successful"),
      "success status is shown",
    );
    ok(true, "success screen shows the success status");
    ok(includes(transferId), "success screen shows the transaction reference");
    ok(includes("750.00"), "success screen shows the transfer amount");
    ok(
      /\d{2}:\d{2}/.test(doc.body.textContent ?? ""),
      "success screen shows the date and time",
    );
    ok(includes("Simulated"), "success screen keeps the simulated label");
    ok(
      includes("Primary Savings Account") && includes("Amal Perera"),
      "success screen summarizes source and beneficiary",
    );

    ok(
      await clickAndSettle(findButton("Download receipt"), 100),
      "download receipt action is clickable",
    );
    await waitFor(
      () => downloads.some((name) => name.startsWith("nexus-receipt-")),
      "download receipt triggers a receipt file download",
    );
    ok(
      downloads.some((name) =>
        name.includes(`nexus-receipt-${transferId}.txt`),
      ),
      `receipt download uses the transfer id (${downloads.at(-1)})`,
    );

    ok(
      await clickAndSettle(
        Array.from(doc.querySelectorAll("a")).find((a) =>
          (a.textContent ?? "").includes("Return to dashboard"),
        ) as HTMLElement,
        400,
      ),
      "return to dashboard action is clickable",
    );
    await waitFor(
      () => win.location.pathname === "/dashboard",
      "return to dashboard navigates to /dashboard",
    );
    ok(true, "return to dashboard action works");

    // ------------------------------------------------------ receipt screen
    await renderApp(`/transfers/receipt/${transferId}`);
    await waitFor(
      () => includes("Transfer receipt") && includes(transferId),
      "receipt screen renders for the transfer",
    );
    ok(true, "receipt screen renders with the transaction reference");
    ok(
      includes("Beneficiary") &&
        includes("Transfer fee") &&
        includes("Total debit") &&
        includes("Projected balance after"),
      "receipt shows beneficiary, fee and total debit",
    );
    ok(includes("775.00"), "receipt shows the total debit amount");
    ok(includes("SIMULATED"), "receipt download is marked simulated");

    ok(
      await clickAndSettle(findButton("Download receipt"), 100),
      "receipt screen download is clickable",
    );
    await waitFor(
      () =>
        downloads.filter((name) => name.includes(`receipt-${transferId}`))
          .length >= 2,
      "receipt screen triggers its own download",
    );
    ok(true, "receipt screen download works");

    ok(
      await clickAndSettle(
        Array.from(doc.querySelectorAll("a")).find((a) =>
          (a.textContent ?? "").includes("Back to transfer status"),
        ) as HTMLElement,
        400,
      ),
      "back to transfer status is clickable",
    );
    await waitFor(
      () => win.location.pathname === `/transfers/success/${transferId}`,
      "receipt links back to the confirmation screen",
    );
    ok(true, "receipt links back to the success screen");

    // --------------------------------------------------------- edge cases
    await renderApp("/transfers/review");
    await waitFor(
      () => includes("No transfer to review"),
      "review without a draft shows a helpful notice",
    );
    ok(
      includes("Start a transfer"),
      "empty review screen links back to the form",
    );
    ok(true, "review without a draft does not crash");

    await renderApp("/transfers/success/NXB-00000000-0000");
    await waitFor(
      () => includes("Transfer not found"),
      "unknown transfer id shows a helpful notice",
    );
    ok(true, "unknown transfer id does not crash");

    // ------------------------------------------------------------- summary
    const passed = results.filter((result) => result.passed).length;
    const failed = results.length - passed;
    console.log("\nTransfers smoke tests\n");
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
    console.error("Transfers smoke suite crashed:", error);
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
