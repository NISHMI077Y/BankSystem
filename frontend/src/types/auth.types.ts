/** Shared types for the (simulated) authentication flow. */

export interface VerifyMfaRequest {
  code: string;
  trustDevice: boolean;
}

export type VerifyMfaResult =
  | { status: "verified"; message: string; trustedDevice: boolean }
  | { status: "rejected"; message: string };

export interface ResendMfaResult {
  status: "sent";
  message: string;
}
