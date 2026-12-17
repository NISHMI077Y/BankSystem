/**
 * Headless smoke test for Screen 02 (MFA verification) + Screen 01 regression.
 * Exercises real React event flow: typing, backspace, paste, submit, mock
 * verification, resend countdown, checkbox, and navigation links.
 *
 * Run from frontend/ (jsdom is a test-only, unsaved dependency):
 *   npm install --no-save jsdom
 *   npx esbuild tests/mfa-smoke.tsx --bundle --format=esm --platform=node \
 *     --jsx=automatic --define:process.env.NODE_ENV='"development"' \
 *     --external:jsdom --outfile=dist/mfa-smoke.mjs
 *   node dist/mfa-smoke.mjs
 */
import "./setup-dom";

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MfaVerificationPage from "@/pages/MfaVerificationPage";
import LoginPage from "@/pages/LoginPage";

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

function setInputValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    win.HTMLInputElement.prototype,
    "value",
  )!.set!;
  setter.call(input, value);
  input.dispatchEvent(new win.Event("input", { bubbles: true }));
}

function pressKey(input: HTMLInputElement, key: string) {
  input.dispatchEvent(
    new win.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
  );
}

function pasteInto(input: HTMLInputElement, text: string) {
  const event = new win.Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", {
    value: { getData: () => text },
  });
  input.dispatchEvent(event);
}

function otpBoxes(): HTMLInputElement[] {
  return Array.from(
    doc.querySelectorAll<HTMLInputElement>(
      'input[aria-label^="Verification code digit"]',
    ),
  );
}

function codeValue(boxes: HTMLInputElement[]) {
  return boxes.map((box) => box.value).join("");
}

function submitForm(form: Element) {
  form.dispatchEvent(new win.Event("submit", { bubbles: true, cancelable: true }));
}

async function main() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const root: Root = createRoot(doc.getElementById("root")!);

  const renderMfa = async () => {
    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={["/mfa-verification"]}>
            <MfaVerificationPage />
          </MemoryRouter>
        </QueryClientProvider>,
      );
    });
  };

  console.log("\n=== Screen 02: MFA verification ===");
  await renderMfa();

  ok(doc.body.textContent?.includes("Verify your identity"), 'heading "Verify your identity"');
  ok(doc.body.textContent?.includes("+94 77 •••• 4821"), "masked contact displayed");
  ok(doc.body.textContent?.includes("6-digit verification code"), "explains the 6-digit code");

  let boxes = otpBoxes();
  ok(boxes.length === 6, "six individual OTP boxes rendered");
  ok(doc.body.textContent?.includes("Resend code in 0:"), "resend countdown visible");
  ok(Boolean(doc.querySelector('a[href="/login"]')), "Back to Login link present");
  ok(Boolean(doc.querySelector('[role="checkbox"]')), '"Trust this device" checkbox present');
  ok(doc.activeElement === boxes[0], "first OTP box auto-focused");

  const form = doc.querySelector("form")!;

  // 1. Inline validation — empty submit
  await act(async () => {
    submitForm(form);
    await sleep(50);
  });
  ok(
    doc.body.textContent?.includes("Enter all six digits of the verification code"),
    "empty submit shows inline validation error",
  );

  // 2. Typing auto-advance
  await act(async () => setInputValue(boxes[0], "1"));
  ok(doc.activeElement === boxes[1], "focus moves to next box after typing");
  ok(boxes[0].value === "1", "typed digit lands in the box");
  for (let i = 1; i < 6; i += 1) {
    await act(async () => setInputValue(boxes[i], String(i + 1)));
  }
  ok(codeValue(boxes) === "123456", "typed code 123456 across the boxes");
  ok(doc.activeElement === boxes[5], "focus stays on the last box");
  await act(async () => {});
  ok(
    !doc.body.textContent?.includes("Enter all six digits"),
    "validation error clears once code is complete",
  );

  // 3. Backspace
  await act(async () => pressKey(boxes[5], "Backspace"));
  ok(boxes[5].value === "", "backspace clears the digit");
  ok(doc.activeElement === boxes[4], "backspace moves focus back one box");

  // 4. Wrong code → mock server rejection
  await act(async () => setInputValue(boxes[5], "9"));
  ok(codeValue(boxes) === "123459", "code edited to 123459");
  await act(async () => {
    submitForm(form);
    await sleep(60);
  });
  ok(doc.body.textContent?.includes("Verifying…"), "loading state shown during verification");
  await act(async () => {
    await sleep(1400);
  });
  ok(doc.body.textContent?.includes("That code is incorrect"), "wrong code shows inline server error");

  // 5. Paste a complete 6-digit code
  await act(async () => {
    boxes[0].focus();
    pasteInto(boxes[0], "123456");
  });
  ok(codeValue(boxes) === "123456", "pasting a full code fills all six boxes");
  ok(doc.activeElement === boxes[5], "paste moves focus to the last box");

  // 6. Trust this device checkbox
  await act(async () => {
    (doc.querySelector('[role="checkbox"]') as HTMLElement).click();
  });
  ok(
    doc.querySelector('[role="checkbox"]')?.getAttribute("aria-checked") === "true",
    "trust device checkbox toggles on",
  );

  // 7. Correct code → mock verification success
  await act(async () => {
    submitForm(form);
    await sleep(60);
  });
  await act(async () => {
    await sleep(1400);
  });
  ok(
    doc.body.textContent?.includes("Verification successful (simulated)"),
    "success alert shown after correct code",
  );
  ok(doc.body.textContent?.includes("Verified (simulated)"), "verify button shows simulated-verified state");
  ok(otpBoxes()[0]?.disabled === true, "OTP inputs disabled after verification");

  // 8. Resend countdown → resend action
  let resendButton: HTMLButtonElement | null = null;
  const deadline = Date.now() + 35_000;
  while (Date.now() < deadline && !resendButton) {
    await act(async () => {
      await sleep(500);
    });
    resendButton =
      Array.from(doc.querySelectorAll("button")).find((button) =>
        button.textContent?.includes("Resend code"),
      ) ?? null;
  }
  ok(Boolean(resendButton), "resend action becomes available after countdown");
  if (resendButton) {
    await act(async () => {
      resendButton!.click();
      await sleep(900);
    });
    ok(
      doc.body.textContent?.includes("simulated — no real SMS"),
      "resend shows mock notice (no real SMS)",
    );
    ok(doc.body.textContent?.includes("Resend code in 0:"), "countdown restarts after resend");
  }

  console.log("\n=== Screen 01 regression: Login ===");
  await act(async () => {
    root.render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/login"]}>
          <LoginPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );
  });
  ok(doc.body.textContent?.includes("Welcome back"), "login screen renders");
  ok(doc.body.textContent?.includes("Use demo credentials"), "login demo button intact");

  // Login flow: demo credentials button → submit → success alert with MFA link
  const demoButton = Array.from(doc.querySelectorAll("button")).find((button) =>
    button.textContent?.includes("Use demo credentials"),
  );
  await act(async () => {
    demoButton?.click();
    await sleep(50);
  });
  ok(
    (doc.querySelector("#email") as HTMLInputElement)?.value === "demo@nexusbank.com",
    "demo credentials button fills the form",
  );
  const loginForm = doc.querySelector("form")!;
  await act(async () => {
    submitForm(loginForm);
    await sleep(60);
  });
  await act(async () => {
    await sleep(1200);
  });
  ok(
    doc.body.textContent?.includes("Demo sign-in successful"),
    "login simulated sign-in succeeds",
  );
  ok(
    Boolean(doc.querySelector('a[href="/mfa-verification"]')),
    "login success alert links to MFA screen",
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
