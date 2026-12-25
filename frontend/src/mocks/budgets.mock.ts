/**
 * Fictional seed data for the budget management module.
 *
 * Amounts spent against these budgets are NEVER stored here — they are
 * derived from the analytics expense matrix (lib/analytics + analytics
 * mock) so budget usage always reconciles with the spending data.
 */

import type { Budget } from "@/types/budget.types";

export const MOCK_BUDGETS: Budget[] = [
  // ---- December 2026 (current month) ----
  { id: "bud-1", category: "Food", month: "2026-12", limit: 15000, createdAt: "2026-12-01" },
  { id: "bud-2", category: "Shopping", month: "2026-12", limit: 10000, createdAt: "2026-12-01" },
  { id: "bud-3", category: "Transport", month: "2026-12", limit: 6000, createdAt: "2026-12-01" },
  { id: "bud-4", category: "Utilities", month: "2026-12", limit: 7000, createdAt: "2026-12-01" },
  { id: "bud-5", category: "Entertainment", month: "2026-12", limit: 4000, createdAt: "2026-12-01" },
  { id: "bud-6", category: "Healthcare", month: "2026-12", limit: 5000, createdAt: "2026-12-01" },

  // ---- Budget history: November 2026 ----
  { id: "bud-7", category: "Food", month: "2026-11", limit: 15000, createdAt: "2026-11-01" },
  { id: "bud-8", category: "Shopping", month: "2026-11", limit: 8000, createdAt: "2026-11-01" },
  { id: "bud-9", category: "Entertainment", month: "2026-11", limit: 4000, createdAt: "2026-11-01" },
  { id: "bud-10", category: "Utilities", month: "2026-11", limit: 7000, createdAt: "2026-11-01" },

  // ---- Budget history: October 2026 ----
  { id: "bud-11", category: "Food", month: "2026-10", limit: 15000, createdAt: "2026-10-01" },
  { id: "bud-12", category: "Shopping", month: "2026-10", limit: 7000, createdAt: "2026-10-01" },
];
