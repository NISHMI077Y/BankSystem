import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import {
  Amount,
  DirectionIcon,
  StatusBadge,
} from "@/components/transactions/TransactionsTable";
import { formatDate } from "@/lib/format";
import type { AccountTransaction } from "@/types/accounts.types";
import type { BankAccount } from "@/types/dashboard.types";

interface TransactionHistoryTableProps {
  transactions: AccountTransaction[];
  /** Used to resolve the account name column. */
  accounts: BankAccount[];
}

/**
 * Full-history transactions table: desktop table (with account + reference)
 * and a mobile card list. Rows link to /transactions/:transactionId —
 * responsive layout mirrors the shared TransactionsTable.
 */
export function TransactionHistoryTable({
  transactions,
  accounts,
}: TransactionHistoryTableProps) {
  const navigate = useNavigate();

  function accountName(accountId: string): string {
    return accounts.find((account) => account.id === accountId)?.name ?? accountId;
  }

  function open(transactionId: string) {
    navigate(`/transactions/${transactionId}`);
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th scope="col" className="py-2.5 pr-4 font-medium">
                Description
              </th>
              <th scope="col" className="py-2.5 pr-4 font-medium">
                Account
              </th>
              <th scope="col" className="py-2.5 pr-4 font-medium">
                Category
              </th>
              <th scope="col" className="py-2.5 pr-4 font-medium">
                Date
              </th>
              <th scope="col" className="py-2.5 pr-4 text-right font-medium">
                Amount
              </th>
              <th scope="col" className="py-2.5 text-right font-medium">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {transactions.map((transaction) => (
              <tr
                key={transaction.id}
                className="cursor-pointer transition-colors hover:bg-muted/50"
                onClick={(event) => {
                  // Let the description link handle its own navigation.
                  if ((event.target as HTMLElement).closest("a")) return;
                  open(transaction.id);
                }}
              >
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-3">
                    <DirectionIcon direction={transaction.direction} />
                    <div className="min-w-0">
                      <span
                        role="link"
                        tabIndex={0}
                        className="font-medium hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            open(transaction.id);
                          }
                        }}
                      >
                        {transaction.description}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {transaction.id}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="py-3 pr-4 text-muted-foreground">
                  {accountName(transaction.accountId)}
                </td>
                <td className="py-3 pr-4">
                  <Badge variant="secondary">{transaction.category}</Badge>
                </td>
                <td className="whitespace-nowrap py-3 pr-4 tabular-nums text-muted-foreground">
                  {formatDate(transaction.date)}
                </td>
                <td className="py-3 pr-4 text-right">
                  <Amount transaction={transaction} />
                </td>
                <td className="py-3 text-right">
                  <StatusBadge status={transaction.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <ul className="space-y-3 md:hidden">
        {transactions.map((transaction) => (
          <li key={transaction.id}>
            <button
              type="button"
              onClick={() => open(transaction.id)}
              className="w-full rounded-lg border border-border/70 p-3.5 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <DirectionIcon direction={transaction.direction} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {transaction.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {accountName(transaction.accountId)} ·{" "}
                      {formatDate(transaction.date)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {transaction.id}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <Amount transaction={transaction} />
                  <div className="mt-1">
                    <StatusBadge status={transaction.status} />
                  </div>
                </div>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
