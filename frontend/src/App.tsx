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
  Wallet,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import DashboardPage from "@/pages/DashboardPage";
import LoginPage from "@/pages/LoginPage";
import MfaVerificationPage from "@/pages/MfaVerificationPage";
import PlaceholderPage from "@/pages/PlaceholderPage";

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

          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardPage />} />
            <Route
              path="accounts"
              element={
                <PlaceholderPage
                  title="My Accounts"
                  description="Account details, statements and balance history."
                  icon={Wallet}
                />
              }
            />
            <Route
              path="transfers"
              element={
                <PlaceholderPage
                  title="Transfer Money"
                  description="Domestic transfers, scheduling and transfer limits."
                  icon={ArrowLeftRight}
                />
              }
            />
            <Route
              path="beneficiaries"
              element={
                <PlaceholderPage
                  title="Beneficiaries"
                  description="Manage saved payees and verify new beneficiaries."
                  icon={UserPlus}
                />
              }
            />
            <Route
              path="transactions"
              element={
                <PlaceholderPage
                  title="Transactions"
                  description="Search, filter and export your full transaction history."
                  icon={Receipt}
                />
              }
            />
            <Route
              path="analytics"
              element={
                <PlaceholderPage
                  title="Financial Analytics"
                  description="Spending breakdowns, trends and category insights."
                  icon={BarChart3}
                />
              }
            />
            <Route
              path="budgets"
              element={
                <PlaceholderPage
                  title="Budget Management"
                  description="Create monthly budgets and track category limits."
                  icon={PieChart}
                />
              }
            />
            <Route
              path="savings"
              element={
                <PlaceholderPage
                  title="Savings Goals"
                  description="Create goals, automate deposits and track progress."
                  icon={PiggyBank}
                />
              }
            />
            <Route
              path="assistant"
              element={
                <PlaceholderPage
                  title="AI Assistant"
                  description="Conversational insights powered by your financial data."
                  icon={Sparkles}
                />
              }
            />
            <Route
              path="settings"
              element={
                <PlaceholderPage
                  title="Settings"
                  description="Profile, security, notifications and session controls."
                  icon={Settings}
                />
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
