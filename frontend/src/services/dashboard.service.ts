/**
 * ⚠️ MOCK dashboard service.
 *
 * The Spring Boot backend does not exist yet. These functions mimic network
 * requests with artificial latency so the dashboard can be developed and
 * demoed end-to-end. All data is fictional — no real accounts are involved.
 */

import { MOCK_DASHBOARD_OVERVIEW } from "@/mocks/dashboard.mock";
import type { DashboardOverview } from "@/types/dashboard.types";

const MOCK_LATENCY_MS = 700;

let simulateFailure = false;

/**
 * Test-only hook: make the next dashboard requests fail so the error state
 * can be exercised. Never called by application code.
 */
export function __simulateDashboardFailure(next: boolean): void {
  simulateFailure = next;
}

const delay = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** Loads the customer dashboard overview (mock). */
export async function fetchDashboardOverview(): Promise<DashboardOverview> {
  await delay(MOCK_LATENCY_MS);

  if (simulateFailure) {
    throw new Error("Unable to load your financial overview. Please try again.");
  }

  return MOCK_DASHBOARD_OVERVIEW;
}
