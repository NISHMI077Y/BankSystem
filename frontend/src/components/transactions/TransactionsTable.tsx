import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatSignedLKR } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  Transaction,
  TransactionStatus,
} from "@/types/dashboard.types";

const STATUS_VARIANT: Record<
  TransactionStatus,
  "success" | "warning" | "destructive"
> = {
  completed: "success",
  pending: "warning",
  failed: "destructive",
};

const STATUS_LABEL: Record<TransactionStatus, string> = {
  completed: "Completed",
  pending: "Pending",
  failed: "Failed",
};

export function DirectionIcon({ direction }: { direction: Transaction["direction"] }) {
  const isCredit = direction === "credit";
  const Icon = isCredit ? ArrowDownLeft : ArrowUpRight;

  return (
    <span
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
        isCredit ? "bg-success/10 text-success" : "bg-muted text-muted-foreground",
      )}
      aria-hidden="true"
    >
      <Icon className="h-4 w-4" />
    </span>
  );
}

export function Amount({ transaction }: { transaction: Transaction }) {
  const isCredit = transaction.direction === "credit";

  return (
    <span
      className={cn(
        "whitespace-nowrap tabular-nums",
        isCredit ? "font-semibold text-success" : "font-medium text-foreground",
      )}
    >
      {formatSignedLKR(transaction.amount, transaction.direction)}
      <span className="sr-only"> {isCredit ? "credit" : "debit"}</span>
    </span>
  );
}

export function StatusBadge({ status }: { status: TransactionStatus }) {
  return (
    <Badge variant={STATUS_VARIANT[status]}>{STATUS_LABEL[status]}</Badge>
  );
}

/**
 * Shared transactions table: desktop table + mobile card list.
 * Used by the dashboard overview and the account activity screens.
 */
export function TransactionsTable({ transactions }: { transactions: Transaction[] }) {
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
                className="transition-colors hover:bg-muted/50"
              >
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-3">
                    <DirectionIcon direction={transaction.direction} />
                    <span className="font-medium">{transaction.description}</span>
                  </div>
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
          <li
            key={transaction.id}
            className="rounded-lg border border-border/70 p-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <DirectionIcon direction={transaction.direction} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {transaction.description}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {transaction.category} · {formatDate(transaction.date)}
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
          </li>
        ))}
      </ul>
    </>
  );
}
