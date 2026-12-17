import type {
  DashboardCustomer,
  DashboardOverview,
  NotificationItem,
} from "@/types/dashboard.types";

/**
 * Fictional dashboard data — every customer, account and transaction below
 * is simulated. Numbers are consistent: account balances add up to the
 * Total Balance summary card (850,000 + 400,000 = 1,250,000 LKR).
 */

export const MOCK_CUSTOMER: DashboardCustomer = {
  firstName: "Nimesh",
  fullName: "Nimesh Perera",
  initials: "NP",
  email: "nimesh.perera@nexusbank.demo",
  tier: "Premium Saver",
};

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Salary credit received",
    description: "LKR 185,000.00 from Acme Technologies Ltd",
    time: "2 min ago",
    route: "/dashboard/transactions",
    read: false,
  },
  {
    id: "notif-2",
    title: "Scheduled payment due tomorrow",
    description: "LKR 12,500.00 loan instalment · Auto-pay enabled",
    time: "1 hr ago",
    route: "/dashboard/transfers",
    read: false,
  },
  {
    id: "notif-3",
    title: "Unusual sign-in blocked",
    description: "A sign-in attempt from an unknown device was blocked",
    time: "5 hrs ago",
    route: "/dashboard/settings",
    read: false,
  },
  {
    id: "notif-4",
    title: "Budget alert",
    description: "Dining has used 85% of its monthly limit",
    time: "Yesterday",
    route: "/dashboard/budgets",
    read: true,
  },
];

export const MOCK_DASHBOARD_OVERVIEW: DashboardOverview = {
  summary: [
    {
      id: "total-balance",
      label: "Total Balance",
      value: "LKR 1,250,000.00",
      changeLabel: "+2.4% vs last month",
      tone: "positive",
    },
    {
      id: "monthly-income",
      label: "Monthly Income",
      value: "LKR 185,000.00",
      changeLabel: "+4.1% vs last month",
      tone: "positive",
    },
    {
      id: "monthly-expenses",
      label: "Monthly Expenses",
      value: "LKR 72,500.00",
      changeLabel: "−3.2% vs last month",
      tone: "positive",
    },
    {
      id: "total-savings",
      label: "Total Savings",
      value: "LKR 450,000.00",
      changeLabel: "+5.8% vs last month",
      tone: "positive",
    },
  ],

  accounts: [
    {
      id: "acc-1",
      name: "Primary Savings Account",
      type: "Savings",
      maskedNumber: "•••• 4821",
      balance: 850000,
    },
    {
      id: "acc-2",
      name: "Current Account",
      type: "Current",
      maskedNumber: "•••• 7309",
      balance: 400000,
    },
  ],

  chartData: [
    { month: "Jul", income: 178000, expenses: 71200 },
    { month: "Aug", income: 182500, expenses: 68900 },
    { month: "Sep", income: 175000, expenses: 81400 },
    { month: "Oct", income: 190000, expenses: 74600 },
    { month: "Nov", income: 181500, expenses: 69800 },
    { month: "Dec", income: 185000, expenses: 72500 },
  ],

  transactions: [
    {
      id: "tx-1",
      description: "Salary — Acme Technologies Ltd",
      category: "Income",
      date: "2026-12-01",
      amount: 185000,
      direction: "credit",
      status: "completed",
    },
    {
      id: "tx-2",
      description: "Keells Supermarket",
      category: "Groceries",
      date: "2026-12-15",
      amount: 8450,
      direction: "debit",
      status: "completed",
    },
    {
      id: "tx-3",
      description: "Electricity bill — CEB",
      category: "Utilities",
      date: "2026-12-16",
      amount: 6200,
      direction: "debit",
      status: "pending",
    },
    {
      id: "tx-4",
      description: "Netflix subscription",
      category: "Entertainment",
      date: "2026-12-14",
      amount: 1990,
      direction: "debit",
      status: "completed",
    },
    {
      id: "tx-5",
      description: "Transfer to Primary Savings",
      category: "Transfer",
      date: "2026-12-12",
      amount: 25000,
      direction: "debit",
      status: "completed",
    },
    {
      id: "tx-6",
      description: "Freelance payout — Design studio",
      category: "Income",
      date: "2026-12-10",
      amount: 42500,
      direction: "credit",
      status: "completed",
    },
    {
      id: "tx-7",
      description: "Nihonbashi Restaurant",
      category: "Dining",
      date: "2026-12-13",
      amount: 6800,
      direction: "debit",
      status: "failed",
    },
  ],
};
