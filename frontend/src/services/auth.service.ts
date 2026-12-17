/**
 * ⚠️ MOCK authentication service.
 *
 * The Spring Boot backend does not exist yet. These functions only mimic
 * network requests with artificial latency so the UI can be developed and
 * demoed end-to-end. NO real authentication ever occurs, no codes are sent,
 * and no credentials leave the browser.
 */

import {
  MOCK_MASKED_CONTACT,
  MOCK_MFA_CODE,
  MOCK_RESEND_LATENCY_MS,
  MOCK_VERIFICATION_LATENCY_MS,
} from "@/mocks/auth.mock";
import type {
  ResendMfaResult,
  VerifyMfaRequest,
  VerifyMfaResult,
} from "@/types/auth.types";

const delay = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** Simulates submitting the 6-digit code for verification. */
export async function verifyMfaCode(
  request: VerifyMfaRequest,
): Promise<VerifyMfaResult> {
  await delay(MOCK_VERIFICATION_LATENCY_MS);

  if (request.code === MOCK_MFA_CODE) {
    return {
      status: "verified",
      message: "Verification successful (simulated).",
      trustedDevice: request.trustDevice,
    };
  }

  return {
    status: "rejected",
    message: "That code is incorrect. Check the demo code in the notice above.",
  };
}

/** Simulates requesting a new verification code. */
export async function resendMfaCode(): Promise<ResendMfaResult> {
  await delay(MOCK_RESEND_LATENCY_MS);

  return {
    status: "sent",
    message: `A new code was sent to ${MOCK_MASKED_CONTACT} (simulated — no real SMS or email was sent).`,
  };
}
