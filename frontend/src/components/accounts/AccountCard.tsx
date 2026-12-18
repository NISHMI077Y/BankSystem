import { ArrowRight, CreditCard } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatLKR } from "@/lib/format";
import type { BankAccount } from "@/types/dashboard.types";

/** Account summary card used on the My Accounts list. */
export function AccountCard({ account }: { account: BankAccount }) {
  return (
    <Card className="flex flex-col p-5 transition-colors hover:border-primary/30">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100"
            aria-hidden="true"
          >
            <CreditCard className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{account.name}</p>
            <p className="text-xs tabular-nums text-muted-foreground">
              {account.maskedNumber}
            </p>
          </div>
        </div>
        <Badge variant="success">Active</Badge>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span className="text-xs text-muted-foreground">Type</span>
        <Badge variant="secondary">{account.type}</Badge>
      </div>

      <div className="mt-4 border-t border-border pt-4">
        <p className="text-xs text-muted-foreground">Available balance</p>
        <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums">
          {formatLKR(account.balance)}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button asChild size="sm" className="flex-1">
          <Link to={`/accounts/${account.id}`}>
            View details
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link to={`/accounts/${account.id}/activity`}>Activity</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link to={`/accounts/${account.id}/statements`}>Statements</Link>
        </Button>
      </div>
    </Card>
  );
}
