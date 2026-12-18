import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import {
  ArrowLeftRight,
  BarChart3,
  PieChart,
  PiggyBank,
  Receipt,
  Settings,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import DashboardPage from "@/pages/DashboardPage";
import LoginPage from "@/pages/LoginPage";
import MfaVerificationPage from "@/pages/MfaVerificationPage";
import PlaceholderPage from "@/pages/PlaceholderPage";
import AccountsListPage from "@/pages/accounts/AccountsListPage";
import AccountDetailsPage from "@/pages/accounts/AccountDetailsPage";
import AccountActivityPage from "@/pages/accounts/AccountActivityPage";
import AccountStatementsPage from "@/pages/accounts/AccountStatementsPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/mfa-verification" element={<MfaVerificationPage />} />

          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route
              path="/dashboard/accounts"
              element={<Navigate to="/accounts" replace />}
            />
            <Route
              path="/dashboard/transfers"
              element={
                <PlaceholderPage
                  title="Transfer Money"
                  description="Domestic transfers, scheduling and transfer limits."
                  icon={ArrowLeftRight}
                />
              }
            />
            <Route
              path="/dashboard/beneficiaries"
              element={
                <PlaceholderPage
                  title="Beneficiaries"
                  description="Manage saved payees and verify new beneficiaries."
                  icon={UserPlus}
                />
              }
            />
            <Route
              path="/dashboard/transactions"
              element={
                <PlaceholderPage
                  title="Transactions"
                  description="Search, filter and export your full transaction history."
                  icon={Receipt}
                />
              }
            />
            <Route
              path="/dashboard/analytics"
              element={
                <PlaceholderPage
                  title="Financial Analytics"
                  description="Spending breakdowns, trends and category insights."
                  icon={BarChart3}
                />
              }
            />
            <Route
              path="/dashboard/budgets"
              element={
                <PlaceholderPage
                  title="Budget Management"
                  description="Create monthly budgets and track category limits."
                  icon={PieChart}
                />
              }
            />
            <Route
              path="/dashboard/savings"
              element={
                <PlaceholderPage
                  title="Savings Goals"
                  description="Create goals, automate deposits and track progress."
                  icon={PiggyBank}
                />
              }
            />
            <Route
              path="/dashboard/assistant"
              element={
                <PlaceholderPage
                  title="AI Assistant"
                  description="Conversational insights powered by your financial data."
                  icon={Sparkles}
                />
              }
            />
            <Route
              path="/dashboard/settings"
              element={
                <PlaceholderPage
                  title="Settings"
                  description="Profile, security, notifications and session controls."
                  icon={Settings}
                />
              }
            />

            {/* Account management module */}
            <Route path="/accounts" element={<AccountsListPage />} />
            <Route
              path="/accounts/:accountId"
              element={<AccountDetailsPage />}
            />
            <Route
              path="/accounts/:accountId/activity"
              element={<AccountActivityPage />}
            />
            <Route
              path="/accounts/:accountId/statements"
              element={<AccountStatementsPage />}
            />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
