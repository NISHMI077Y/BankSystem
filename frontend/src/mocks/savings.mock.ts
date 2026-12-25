/**
 * Fictional seed data for the savings goals module.
 * All amounts are LKR and simulated — no real savings products exist.
 * Contribution sums reconcile with each goal's currentAmount (asserted
 * by savings-smoke).
 */

import type { SavingsGoal } from "@/types/savings.types";

export const MOCK_SAVINGS_GOALS: SavingsGoal[] = [
  {
    id: "goal-1",
    name: "Emergency fund",
    targetAmount: 600000,
    currentAmount: 240000,
    targetDate: "2027-06-30",
    createdAt: "2026-08-15",
    contributions: [
      { id: "c-1", amount: 100000, date: "2026-09-01" },
      { id: "c-2", amount: 70000, date: "2026-10-05" },
      { id: "c-3", amount: 70000, date: "2026-11-02" },
    ],
  },
  {
    id: "goal-2",
    name: "Japan trip",
    targetAmount: 450000,
    currentAmount: 412500,
    targetDate: "2027-03-31",
    createdAt: "2026-07-10",
    contributions: [
      { id: "c-4", amount: 150000, date: "2026-07-20" },
      { id: "c-5", amount: 142500, date: "2026-09-10" },
      { id: "c-6", amount: 120000, date: "2026-11-15" },
    ],
  },
  {
    id: "goal-3",
    name: "New laptop",
    targetAmount: 250000,
    currentAmount: 250000,
    targetDate: "2026-12-31",
    createdAt: "2026-06-01",
    contributions: [
      { id: "c-7", amount: 125000, date: "2026-06-10" },
      { id: "c-8", amount: 125000, date: "2026-09-15" },
    ],
  },
];
