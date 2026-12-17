/**
 * Mock data for the simulated authentication flow.
 * All values are fictional — no real codes or contacts exist.
 */

/** The only code the mock verifier accepts. */
export const MOCK_MFA_CODE = "123456";

/** Masked contact shown to the user (fictional). */
export const MOCK_MASKED_CONTACT = "+94 77 •••• 4821";

/** Simulated network latency (ms). */
export const MOCK_VERIFICATION_LATENCY_MS = 900;
export const MOCK_RESEND_LATENCY_MS = 600;

/** Seconds before the user may request a new code. */
export const RESEND_COOLDOWN_SECONDS = 30;
