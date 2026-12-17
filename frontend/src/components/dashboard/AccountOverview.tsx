import { CreditCard } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatLKR } from "@/lib/format";
import type { BankAccount } from "@/types/dashboard.types";

/** Account list with masked numbers and available balances. */
export function AccountOverview({ accounts }: { accounts: BankAccount[] }) {
  return (
    <Card className="h-full">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-base">Accounts</CardTitle>
          <CardDescription>Available balances</CardDescription>
        </div>
        <Button asChild variant="link" size="sm">
          <Link to="/dashboard/accounts">View all</Link>
        </Button>
      </CardHeader>
      <CardContent className="divide-y divide-border">
        {accounts.map((account) => (
          <div
            key={account.id}
            className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-navy-700"
                aria-hidden="true"
              >
                <CreditCard className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{account.name}</p>
                <p className="text-xs tabular-nums text-muted-foreground">
                  {account.maskedNumber} · {account.type}
                </p>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-sm font-semibold tabular-nums">
                {formatLKR(account.balance)}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Available balance
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
