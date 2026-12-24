/**
 * ⚠️ MOCK analytics service.
 *
 * Serves the deterministic 12-month dataset with artificial latency.
 * All figures are fictional and calculated in the browser — no backend,
 * no advisor, no generated financial advice.
 */

import { ANALYTICS_MONTHS } from "@/mocks/analytics.mock";
import type { AnalyticsMonth } from "@/mocks/analytics.mock";

const MOCK_LATENCY_MS = 600;

let simulateFailure = false;

/**
 * Test-only hook: make analytics requests fail so the error state can be
 * exercised. Never called by application code.
 */
export function __simulateAnalyticsFailure(next: boolean): void {
  simulateFailure = next;
}

const delay = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** Full monthly dataset (Jan–Dec 2026), ascending. */
export async function fetchAnalyticsMonths(): Promise<AnalyticsMonth[]> {
  await delay(MOCK_LATENCY_MS);
  if (simulateFailure) {
    throw new Error("Unable to load analytics. Please try again.");
  }
  return [...ANALYTICS_MONTHS];
}
