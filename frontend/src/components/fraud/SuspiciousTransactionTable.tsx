import { Link } from "react-router-dom";
import { formatDate, formatLKR } from "@/lib/format";
import type { FraudAlertRecord } from "@/types/fraud.types";
import { FraudRiskBadge, TransactionStatusBadge } from "./FraudBadges";

interface SuspiciousTransactionTableProps {
  records: FraudAlertRecord[];
  /** Hide alert/customer columns when already viewing one alert. */
  showAlert?: boolean;
}

/** Reusable suspicious-transaction table with a mobile card layout. */
export function SuspiciousTransactionTable({
  records,
  showAlert = true,
}: SuspiciousTransactionTableProps) {
  const rows = records.flatMap((record) =>
    record.alert.transactions.map((transaction) => ({
      transaction,
      record,
    })),
  );

  if (rows.length === 0) return null;

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
            <tr>
              {showAlert && <th className="px-5 py-3 font-medium">Alert / customer</th>}
              <th className="px-4 py-3 font-medium">Suspicious transaction</th>
              <th className="px-4 py-3 font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Date / status</th>
              <th className="px-4 py-3 font-medium">Reference / location</th>
              {showAlert && <th className="px-5 py-3 font-medium"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map(({ transaction, record }) => (
              <tr
                key={transaction.id}
                data-transaction-id={transaction.id}
                className="align-middle hover:bg-muted/30"
              >
                {showAlert && (
                  <td className="px-5 py-4">
                    <Link
                      to={`/employee/fraud/${record.alert.id}`}
                      className="font-medium text-foreground hover:text-primary"
                    >
                      {record.alert.id}
                    </Link>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {record.customer.name} · {record.customer.id}
                    </p>
                    <div className="mt-2">
                      <FraudRiskBadge level={record.alert.riskLevel} />
                    </div>
                  </td>
                )}
                <td className="px-4 py-4">
                  <p className="font-medium">{transaction.description}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{transaction.merchant}</p>
                </td>
                <td className="px-4 py-4 font-medium tabular-nums">
                  {formatLKR(transaction.amount)}
                </td>
                <td className="px-4 py-4">
                  <p className="text-xs text-muted-foreground">{formatDate(transaction.date)}</p>
                  <div className="mt-2">
                    <TransactionStatusBadge status={transaction.status} />
                  </div>
                </td>
                <td className="px-4 py-4">
                  <p className="text-xs font-medium">{transaction.reference}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{transaction.location}</p>
                </td>
                {showAlert && (
                  <td className="px-5 py-4 text-right">
                    <Link
                      to={`/employee/fraud/${record.alert.id}`}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      View alert
                    </Link>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 p-4 md:hidden">
        {rows.map(({ transaction, record }) => (
          <li
            key={transaction.id}
            data-transaction-id={transaction.id}
            className="rounded-lg border bg-card p-4"
          >
            {showAlert && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Link
                    to={`/employee/fraud/${record.alert.id}`}
                    className="text-xs font-medium text-primary"
                  >
                    {record.alert.id}
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">{record.customer.name}</p>
                </div>
                <FraudRiskBadge level={record.alert.riskLevel} />
              </div>
            )}
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium">{transaction.description}</p>
                <p className="mt-1 text-xs text-muted-foreground">{transaction.merchant}</p>
              </div>
              <TransactionStatusBadge status={transaction.status} />
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-muted-foreground">Amount</dt>
                <dd className="mt-1 font-medium tabular-nums">{formatLKR(transaction.amount)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Date</dt>
                <dd className="mt-1">{formatDate(transaction.date)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Reference</dt>
                <dd className="mt-1 break-words">{transaction.reference}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Location</dt>
                <dd className="mt-1">{transaction.location}</dd>
              </div>
            </dl>
            {showAlert && (
              <Link
                to={`/employee/fraud/${record.alert.id}`}
                className="mt-4 inline-block text-xs font-medium text-primary hover:underline"
              >
                View alert
              </Link>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
