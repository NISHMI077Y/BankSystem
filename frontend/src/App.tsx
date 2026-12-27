import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Settings } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import DashboardPage from "@/pages/DashboardPage";
import LoginPage from "@/pages/LoginPage";
import MfaVerificationPage from "@/pages/MfaVerificationPage";
import PlaceholderPage from "@/pages/PlaceholderPage";
import AccountsListPage from "@/pages/accounts/AccountsListPage";
import AccountDetailsPage from "@/pages/accounts/AccountDetailsPage";
import AccountActivityPage from "@/pages/accounts/AccountActivityPage";
import AccountStatementsPage from "@/pages/accounts/AccountStatementsPage";
import AnalyticsPage from "@/pages/analytics/AnalyticsPage";
import AssistantPage from "@/pages/assistant/AssistantPage";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminUserDirectoryPage } from "@/pages/admin/AdminUserDirectoryPage";
import { AdminUserDetailsPage } from "@/pages/admin/AdminUserDetailsPage";
import AdminDashboardPage from "@/pages/admin/AdminDashboardPage";
import AdminRolesPage from "@/pages/admin/AdminRolesPage";
import AdminAuditLogsPage from "@/pages/admin/AdminAuditLogsPage";
import AdminSystemMonitoringPage from "@/pages/admin/AdminSystemMonitoringPage";
import { EmployeeLayout } from "@/components/employee/EmployeeLayout";
import EmployeeDashboardPage from "@/pages/employee/EmployeeDashboardPage";
import EmployeeCustomersPage from "@/pages/employee/EmployeeCustomersPage";
import EmployeeCustomerDetailsPage from "@/pages/employee/EmployeeCustomerDetailsPage";
import EmployeeVerificationsPage from "@/pages/employee/EmployeeVerificationsPage";
import FraudAlertsPage from "@/pages/employee/FraudAlertsPage";
import FraudAlertDetailsPage from "@/pages/employee/FraudAlertDetailsPage";
import BudgetsPage from "@/pages/budgets/BudgetsPage";
import NewBudgetPage from "@/pages/budgets/NewBudgetPage";
import SavingsPage from "@/pages/savings/SavingsPage";
import NewSavingsPage from "@/pages/savings/NewSavingsPage";
import BeneficiariesListPage from "@/pages/beneficiaries/BeneficiariesListPage";
import BeneficiaryCreatePage from "@/pages/beneficiaries/BeneficiaryCreatePage";
import BeneficiaryDetailsPage from "@/pages/beneficiaries/BeneficiaryDetailsPage";
import TransactionsHistoryPage from "@/pages/transactions/TransactionsHistoryPage";
import TransactionDetailsPage from "@/pages/transactions/TransactionDetailsPage";
import TransferMoneyPage from "@/pages/transfers/TransferMoneyPage";
import TransferReviewPage from "@/pages/transfers/TransferReviewPage";
import TransferSuccessPage from "@/pages/transfers/TransferSuccessPage";
import TransferReceiptPage from "@/pages/transfers/TransferReceiptPage";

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

          {/* Separate super admin portal */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route
              path="users"
              element={<AdminUserDirectoryPage userType="customer" />}
            />
            <Route
              path="users/:userId"
              element={<AdminUserDetailsPage userType="customer" />}
            />
            <Route
              path="employees"
              element={<AdminUserDirectoryPage userType="employee" />}
            />
            <Route
              path="employees/:userId"
              element={<AdminUserDetailsPage userType="employee" />}
            />
            <Route path="roles" element={<AdminRolesPage />} />
            <Route path="audit-logs" element={<AdminAuditLogsPage />} />
            <Route
              path="system-monitoring"
              element={<AdminSystemMonitoringPage />}
            />
          </Route>

          {/* Separate employee operations portal */}
          <Route path="/employee" element={<EmployeeLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<EmployeeDashboardPage />} />
            <Route path="customers" element={<EmployeeCustomersPage />} />
            <Route
              path="customers/:customerId"
              element={<EmployeeCustomerDetailsPage />}
            />
            <Route path="verifications" element={<EmployeeVerificationsPage />} />
            <Route path="fraud" element={<FraudAlertsPage />} />
            <Route
              path="fraud/:alertId"
              element={<FraudAlertDetailsPage />}
            />
          </Route>

          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route
              path="/dashboard/accounts"
              element={<Navigate to="/accounts" replace />}
            />
            <Route
              path="/dashboard/transfers"
              element={<Navigate to="/transfers" replace />}
            />
            <Route
              path="/dashboard/beneficiaries"
              element={<Navigate to="/beneficiaries" replace />}
            />
            <Route
              path="/dashboard/transactions"
              element={<Navigate to="/transactions" replace />}
            />
            <Route
              path="/dashboard/analytics"
              element={<Navigate to="/analytics" replace />}
            />
            <Route
              path="/dashboard/budgets"
              element={<Navigate to="/budgets" replace />}
            />
            <Route
              path="/dashboard/savings"
              element={<Navigate to="/savings" replace />}
            />
            <Route
              path="/dashboard/assistant"
              element={<Navigate to="/assistant" replace />}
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

            {/* Financial analytics module */}
            <Route path="/analytics" element={<AnalyticsPage />} />

            {/* Informational AI banking assistant module */}
            <Route path="/assistant" element={<AssistantPage />} />

            {/* Budget management module */}
            <Route path="/budgets" element={<BudgetsPage />} />
            <Route path="/budgets/new" element={<NewBudgetPage />} />

            {/* Savings goals module */}
            <Route path="/savings" element={<SavingsPage />} />
            <Route path="/savings/new" element={<NewSavingsPage />} />

            {/* Beneficiary management module */}
            <Route path="/beneficiaries" element={<BeneficiariesListPage />} />
            <Route
              path="/beneficiaries/new"
              element={<BeneficiaryCreatePage />}
            />
            <Route
              path="/beneficiaries/:beneficiaryId"
              element={<BeneficiaryDetailsPage />}
            />

            {/* Transaction history module */}
            <Route path="/transactions" element={<TransactionsHistoryPage />} />
            <Route
              path="/transactions/:transactionId"
              element={<TransactionDetailsPage />}
            />

            {/* Money transfer module */}
            <Route path="/transfers" element={<TransferMoneyPage />} />
            <Route path="/transfers/review" element={<TransferReviewPage />} />
            <Route
              path="/transfers/success/:transferId"
              element={<TransferSuccessPage />}
            />
            <Route
              path="/transfers/receipt/:transferId"
              element={<TransferReceiptPage />}
            />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
