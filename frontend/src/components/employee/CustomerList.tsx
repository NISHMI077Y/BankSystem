import { Link } from "react-router-dom";
import { formatDate, formatLKR } from "@/lib/format";
import type { EmployeeCustomer } from "@/types/employee.types";
import {
  CustomerStatusBadge,
  RiskBadge,
  VerificationStatusBadge,
} from "./EmployeeBadges";

/** Responsive customer table for desktop and cards for narrow screens. */
export function CustomerList({
  customers,
}: {
  customers: EmployeeCustomer[];
}) {
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Segment</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Verification</th>
              <th className="px-4 py-3 font-medium">Risk</th>
              <th className="px-4 py-3 font-medium">Activity / balance</th>
              <th className="px-5 py-3 font-medium"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {customers.map((customer) => (
              <tr key={customer.id} className="align-middle hover:bg-muted/30">
                <td className="px-5 py-4">
                  <Link
                    to={`/employee/customers/${customer.id}`}
                    className="font-medium text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  >
                    {customer.name}
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {customer.id} · {customer.email}
                  </p>
                </td>
                <td className="px-4 py-4 capitalize text-muted-foreground">
                  {customer.segment}
                </td>
                <td className="px-4 py-4"><CustomerStatusBadge status={customer.status} /></td>
                <td className="px-4 py-4">
                  <VerificationStatusBadge status={customer.verificationStatus} />
                </td>
                <td className="px-4 py-4"><RiskBadge risk={customer.riskLevel} /></td>
                <td className="px-4 py-4">
                  <p className="text-xs text-muted-foreground">
                    {formatDate(customer.lastActivity)} · {customer.accounts} account{customer.accounts === 1 ? "" : "s"}
                  </p>
                  <p className="mt-1 font-medium tabular-nums">
                    {formatLKR(customer.totalBalance)}
                  </p>
                </td>
                <td className="px-5 py-4 text-right">
                  <Link
                    to={`/employee/customers/${customer.id}`}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    View profile
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 p-4 md:hidden">
        {customers.map((customer) => (
          <li key={customer.id} className="rounded-lg border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link
                  to={`/employee/customers/${customer.id}`}
                  className="font-medium text-foreground hover:text-primary"
                >
                  {customer.name}
                </Link>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {customer.id} · {customer.email}
                </p>
              </div>
              <CustomerStatusBadge status={customer.status} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <VerificationStatusBadge status={customer.verificationStatus} />
              <RiskBadge risk={customer.riskLevel} />
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-muted-foreground">Segment</dt>
                <dd className="mt-1 capitalize">{customer.segment}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Last activity</dt>
                <dd className="mt-1">{formatDate(customer.lastActivity)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Accounts</dt>
                <dd className="mt-1">{customer.accounts}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Balance</dt>
                <dd className="mt-1 font-medium tabular-nums">{formatLKR(customer.totalBalance)}</dd>
              </div>
            </dl>
            <Link
              to={`/employee/customers/${customer.id}`}
              className="mt-4 inline-block text-xs font-medium text-primary hover:underline"
            >
              View profile
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
